import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, firstValueFrom, of, Subscription, timeout } from 'rxjs';
import { TRIAGE_QUESTIONS } from '../data/triage-questions.data';
import { ChatInputConfig, ChatMessage, ChatOption } from '../models/chat.models';
import { DentallySimulationResult } from '../models/dentally.models';
import { StaffTriageSummary, TriageAnswers, TriageQuestion } from '../models/triage.models';
import { MockAiAgentService } from './mock-ai-agent.service';
import { MockDentallyIntegrationService } from './mock-dentally-integration.service';
import { TriageScoringService } from './triage-scoring.service';
import { TriageSummaryService } from './triage-summary.service';
import { BrowserSpeechVoiceService } from './browser-speech-voice.service';
import { ChatApiResponse, ChatApiService } from './chat-api.service';
import { TriageApiService, TriageSubmitResponse } from './triage-api.service';
import { VoiceApiService } from './voice-api.service';
import { DevMockScenarioService } from './dev-mock-scenario.service';
import { VOICE_OUTPUT_PORT, VoiceOutputPort, VoicePlaybackState } from './voice-output.port';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ChatFlowService {
  private readonly configuredVoice = inject(VOICE_OUTPUT_PORT, { optional: true });
  private readonly browserVoice = inject(BrowserSpeechVoiceService);
  private readonly chatApi = inject(ChatApiService);
  private readonly triageApi = inject(TriageApiService);
  private readonly voiceApi = inject(VoiceApiService);
  private readonly devMockScenarios = inject(DevMockScenarioService);
  private readonly voice: VoiceOutputPort = this.configuredVoice ?? this.browserVoice;
  private voiceSubscription: Subscription | null = null;
  private voiceRunId = 0;

  private readonly messagesState = signal<ChatMessage[]>([]);
  private readonly optionsState = signal<ChatOption[]>([]);
  private readonly inputState = signal<ChatInputConfig | null>(null);
  private readonly answersState = signal<Partial<TriageAnswers>>({});
  private readonly currentQuestionIdState = signal<string | null>(null);
  private readonly isTypingState = signal(false);
  private readonly isSubmittingState = signal(false);
  private readonly loadingLabelState = signal<string | null>(null);
  private readonly urgencyState = signal<ReturnType<TriageScoringService['calculate']> | null>(null);
  private readonly summaryState = signal<StaffTriageSummary | null>(null);
  private readonly submissionState = signal<DentallySimulationResult | null>(null);
  private readonly errorState = signal<string | null>(null);
  private readonly voiceEnabledState = signal(true);
  private readonly voicePlaybackState = signal<VoicePlaybackState>({ status: 'idle' });
  private readonly sessionIdState = signal<string>(`session-${Date.now()}`);

  readonly messages = computed(() => this.messagesState());
  readonly options = computed(() => this.optionsState());
  readonly inputConfig = computed(() => this.inputState());
  readonly isTyping = computed(() => this.isTypingState());
  readonly isSubmitting = computed(() => this.isSubmittingState());
  readonly loadingLabel = computed(() => this.loadingLabelState());
  readonly urgency = computed(() => this.urgencyState());
  readonly staffSummary = computed(() => this.summaryState());
  readonly latestSubmission = computed(() => this.submissionState());
  readonly error = computed(() => this.errorState());
  readonly voiceEnabled = computed(() => this.voiceEnabledState());
  readonly voiceState = computed(() => this.voicePlaybackState());
  readonly isSpeaking = computed(() => this.voicePlaybackState().status === 'speaking');
  readonly latestAssistantMessageId = computed(() => {
    const assistantMessages = this.messagesState().filter((message) => message.role === 'assistant');
    return assistantMessages.at(-1)?.id ?? null;
  });

  constructor(
    private readonly aiAgent: MockAiAgentService,
    private readonly dentally: MockDentallyIntegrationService,
    private readonly scoring: TriageScoringService,
    private readonly summaries: TriageSummaryService
  ) {
    this.voice.voiceState$.subscribe((state) => this.voicePlaybackState.set(state));
  }

  async ensureStarted(): Promise<void> {
    if (this.messagesState().length > 0) {
      return;
    }

    await this.restartChat();
  }

  async restartChat(options: { speakIntro?: boolean } = {}): Promise<void> {
    const speakIntro = options.speakIntro ?? true;

    this.stopVoice();
    this.messagesState.set([]);
    this.optionsState.set([]);
    this.inputState.set(null);
    this.answersState.set({});
    this.currentQuestionIdState.set(null);
    this.urgencyState.set(null);
    this.summaryState.set(null);
    this.submissionState.set(null);
    this.errorState.set(null);
    this.loadingLabelState.set(null);

    const firstQuestion = TRIAGE_QUESTIONS[0];
    if (!firstQuestion) {
      return;
    }

    const backendStarted = await this.tryStartBackendChat();
    if (backendStarted) {
      return;
    }

    const intro = this.aiAgent.buildWelcomeIntro(firstQuestion);
    for (const message of intro.messages) {
      await this.replyWithTyping(message, { speak: speakIntro });
    }

    this.optionsState.set(intro.options);
    this.currentQuestionIdState.set(firstQuestion.id);
  }

  async chooseOption(option: ChatOption): Promise<void> {
    if (this.isTypingState() || this.isSubmittingState() || this.loadingLabelState()) {
      return;
    }

    this.pushUserMessage(option.label);
    this.stopVoice();

    if (option.id === 'restart-chat') {
      await this.restartChat();
      return;
    }

    if (option.id === 'submit-triage') {
      this.optionsState.set([]);
      this.inputState.set(null);
      await this.submitToDentally();
      return;
    }

    const questionId = this.currentQuestionIdState();
    if (!questionId) {
      return;
    }

    this.optionsState.set([]);
    this.inputState.set(null);
    this.loadingLabelState.set('Checking the next question...');

    try {
      const backendHandled = await this.trySendBackendMessage({
        selectedOptionId: option.id,
        message: option.label,
        currentStep: questionId,
      });
      if (backendHandled) {
        return;
      }

      this.saveAnswer(questionId, option.value);
      this.currentQuestionIdState.set(null);

      await this.continueFlow(questionId);
    } finally {
      this.loadingLabelState.set(null);
    }
  }

  async submitInput(rawValue: string): Promise<void> {
    const inputConfig = this.inputState();
    if (!inputConfig || this.isTypingState() || this.isSubmittingState() || this.loadingLabelState()) {
      return;
    }

    const value = rawValue.trim();
    if (!value) {
      return;
    }

    this.pushUserMessage(value);
    this.stopVoice();
    this.optionsState.set([]);
    this.inputState.set(null);
    this.loadingLabelState.set('Checking your answer...');

    try {
      if (inputConfig.questionId === 'generalQuestion') {
        const backendHandled = await this.trySendBackendMessage({
          message: value,
          currentStep: inputConfig.questionId,
        });
        if (backendHandled) {
          return;
        }

        await this.replyWithTyping(this.aiAgent.buildGeneralQuestionResponse(value));
        await this.askNextQuestion();
        return;
      }

      const backendHandled = await this.trySendBackendMessage({
        message: value,
        currentStep: inputConfig.questionId,
      });
      if (backendHandled) {
        return;
      }

      this.saveAnswer(inputConfig.questionId, value);
      this.currentQuestionIdState.set(null);
      await this.continueFlow(inputConfig.questionId);
    } finally {
      this.loadingLabelState.set(null);
    }
  }

  setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabledState.set(enabled);

    if (!enabled) {
      this.stopVoice();
    }
  }

  toggleVoice(): void {
    this.setVoiceEnabled(!this.voiceEnabledState());
  }

  stopVoice(): void {
    this.voiceRunId += 1;
    this.voiceSubscription?.unsubscribe();
    this.voiceSubscription = null;
    this.voice.stop();
  }

  private async continueFlow(lastQuestionId: string): Promise<void> {
    if (lastQuestionId === 'mainConcern' && this.answersState().mainConcern === 'general-question') {
      await this.replyWithTyping(
        this.aiAgent.createAssistantMessage('Please type your question. I will only answer approved clinic FAQ topics.')
      );
      this.inputState.set({
        questionId: 'generalQuestion',
        label: 'General question',
        placeholder: 'Type your question',
        inputType: 'text',
      });
      return;
    }

    const severeWarning = this.aiAgent.buildSevereWarningIfNeeded(this.answersState());
    if (severeWarning) {
      await this.replyWithTyping(severeWarning);
    }

    await this.askNextQuestion();
  }

  private async askNextQuestion(): Promise<void> {
    const nextQuestion = this.getNextQuestion();

    if (!nextQuestion) {
      await this.finishFlow();
      return;
    }

    this.currentQuestionIdState.set(nextQuestion.id);
    this.errorState.set(null);

    if (nextQuestion.mode === 'options') {
      const response = this.aiAgent.buildQuestionPrompt(nextQuestion);
      await this.replyWithTyping(response.message);
      this.optionsState.set(response.options);
      return;
    }

    const message = this.aiAgent.buildInputPrompt(nextQuestion);
    await this.replyWithTyping(message);
    this.inputState.set({
      questionId: nextQuestion.id,
      label: nextQuestion.prompt,
      placeholder: nextQuestion.placeholder,
      inputType: nextQuestion.inputType ?? 'text',
    });
  }

  private async finishFlow(): Promise<void> {
    const urgency = this.scoring.calculate(this.answersState());
    const summary = this.summaries.create(this.answersState(), urgency);
    this.urgencyState.set(urgency);
    this.summaryState.set(summary);

    await this.replyWithTyping(
      this.aiAgent.createAssistantMessage(
        `Triage complete. Urgency: ${urgency.level}. ${urgency.safetyNotice} ${urgency.safeNextStep}`,
        urgency.level === 'RED' ? 'warning' : 'result'
      )
    );

    await this.replyWithTyping(
      this.aiAgent.createAssistantMessage(`Staff summary prepared: ${summary.headline}.`, 'status')
    );

    if (this.answersState().consent === true) {
      await this.submitToDentally();
    } else {
      this.optionsState.set([{ id: 'restart-chat', label: 'Restart chat', value: 'restart' }]);
      await this.replyWithTyping(
        this.aiAgent.createAssistantMessage('Consent was not provided, so this chat cannot submit the triage summary.', 'warning')
      );
    }

    this.inputState.set(null);
    this.currentQuestionIdState.set(null);
  }

  private async submitToDentally(): Promise<void> {
    const urgency = this.urgencyState();
    const summary = this.summaryState();
    if (!urgency || !summary) {
      return;
    }

    this.isSubmittingState.set(true);
    this.loadingLabelState.set('Sending triage summary to the clinic system...');
    this.errorState.set(null);
    await this.replyWithTyping(this.aiAgent.createAssistantMessage('Submitting triage summary to mock Dentally...', 'status'));
    this.loadingLabelState.set('Sending triage summary to the clinic system...');

    try {
      const backendResult = environment.enableBackendApi
        ? await firstValueFrom(
            this.triageApi
              .submit(this.sessionIdState(), this.answersState(), this.getSelectedDevScenario())
              .pipe(timeout(2500), catchError(() => of(null)))
          )
        : null;
      const result = backendResult ? this.toDentallySimulationResult(backendResult) : await firstValueFrom(
        this.dentally.simulateSubmission({
          answers: this.answersState(),
          urgency: urgency.level,
          summary,
        }, this.getSelectedDevScenario())
      );

      this.submissionState.set(result);
      await this.replyWithTyping(this.aiAgent.createAssistantMessage(`Patient lookup: ${result.patientLookup.message}`, 'status'));
      await this.replyWithTyping(
        this.aiAgent.createAssistantMessage(`Appointment lookup: ${result.appointmentLookup.message}`, 'status')
      );
      await this.replyWithTyping(this.aiAgent.createAssistantMessage(`Dentally write: ${result.writeResult.message}`, 'status'));
      await this.replyWithTyping(
        this.aiAgent.createAssistantMessage(`Submission reference: ${result.submissionReference}`, 'status')
      );
      this.optionsState.set([{ id: 'restart-chat', label: 'Restart chat', value: 'restart' }]);
    } catch (error) {
      this.errorState.set(error instanceof Error ? error.message : 'Unexpected mock Dentally error');
      await this.replyWithTyping(
        this.aiAgent.createAssistantMessage('Mock Dentally submission failed. A staff member should retry manually.', 'warning')
      );
      this.optionsState.set([{ id: 'restart-chat', label: 'Restart chat', value: 'restart' }]);
    } finally {
      this.isSubmittingState.set(false);
      this.loadingLabelState.set(null);
    }
  }

  private getNextQuestion(): TriageQuestion | undefined {
    const answers = this.answersState();
    return TRIAGE_QUESTIONS.find((question) => {
      const value = answers[question.id];
      return value === undefined || value === null || value === '';
    });
  }

  private saveAnswer(questionId: string, rawValue: string | number | boolean): void {
    const booleanQuestions = [
      'feverOrUnwell',
      'difficultyBreathingOrSwallowing',
      'knockedOutTooth',
      'brokenTooth',
      'lostFillingOrCrown',
      'consent',
    ];

    const value =
      questionId === 'painScore'
        ? Number(rawValue)
        : booleanQuestions.includes(questionId)
          ? rawValue === true || rawValue === 'true'
          : rawValue;

    this.answersState.set({
      ...this.answersState(),
      [questionId]: value,
    });
  }

  private pushUserMessage(text: string): void {
    this.messagesState.set([
      ...this.messagesState(),
      {
        id: this.createId('user'),
        role: 'user',
        text,
        kind: 'default',
        timestamp: new Date().toISOString(),
      },
    ]);
  }

  private async replyWithTyping(message: ChatMessage, options: { speak?: boolean } = {}): Promise<void> {
    const shouldSpeak = options.speak ?? true;

    this.loadingLabelState.set(null);
    this.isTypingState.set(true);
    await this.wait(10);
    this.isTypingState.set(false);
    this.messagesState.set([...this.messagesState(), message]);

    if (shouldSpeak && message.role === 'assistant') {
      this.speakAssistantMessage(message.text);
    }
  }

  private speakAssistantMessage(text: string): void {
    const rawText = text.trim();
    if (!this.voiceEnabledState() || !rawText) {
      return;
    }

    const runId = this.voiceRunId + 1;
    this.voiceRunId = runId;
    this.voiceSubscription?.unsubscribe();

    void this.prepareVoiceText(rawText).then((preparedText) => {
      if (this.voiceRunId !== runId) {
        return;
      }

      const spokenText = preparedText.trim();
      if (!spokenText) {
        this.voice.stop();
        return;
      }

      this.voiceSubscription = this.voice.speak(spokenText).subscribe({
        error: () => {
          if (this.voiceRunId === runId) {
            this.voicePlaybackState.set({ status: 'error', message: 'Voice playback failed.' });
          }
        },
        complete: () => {
          if (this.voiceRunId === runId && this.voicePlaybackState().status !== 'error') {
            this.voiceSubscription = null;
          }
        },
      });
    }).catch(() => {
      if (this.voiceRunId === runId) {
        this.voicePlaybackState.set({ status: 'error', message: 'Voice playback failed.' });
      }
    });
  }

  private async tryStartBackendChat(): Promise<boolean> {
    if (!environment.enableBackendApi) {
      return false;
    }

    const response = await firstValueFrom(
      this.chatApi
        .sendMessage({
          sessionId: this.sessionIdState(),
          answers: {},
        })
        .pipe(timeout(2500), catchError(() => of(null)))
    );

    if (!response) {
      return false;
    }

    this.sessionIdState.set(response.sessionId);
    await this.applyBackendResponse(response);
    await this.replyWithTyping(
      this.aiAgent.createAssistantMessage('This is not a diagnosis. I can only guide approved triage questions and clinic FAQ answers.', 'disclaimer')
    );
    return true;
  }

  private async trySendBackendMessage(request: {
    selectedOptionId?: string;
    message?: string;
    currentStep: string;
  }): Promise<boolean> {
    if (!environment.enableBackendApi) {
      return false;
    }

    const response = await firstValueFrom(
      this.chatApi
        .sendMessage({
          sessionId: this.sessionIdState(),
          answers: this.answersState(),
          ...request,
        })
        .pipe(timeout(2500), catchError(() => of(null)))
    );

    if (!response) {
      return false;
    }

    this.optionsState.set([]);
    this.inputState.set(null);
    this.currentQuestionIdState.set(null);
    await this.applyBackendResponse(response);
    return true;
  }

  private async applyBackendResponse(response: ChatApiResponse): Promise<void> {
    this.sessionIdState.set(response.sessionId);
    this.answersState.set(response.answers);

    if (response.urgency) {
      this.urgencyState.set(response.urgency);
    }

    if (response.summary) {
      this.summaryState.set(response.summary);
    }

    await this.replyWithTyping(this.aiAgent.createAssistantMessage(response.assistantMessage, response.messageKind));

    if (response.isComplete) {
      this.optionsState.set([{ id: 'restart-chat', label: 'Restart chat', value: 'restart' }]);
      if (response.answers.consent === true) {
        await this.submitToDentally();
      } else {
        await this.replyWithTyping(
          this.aiAgent.createAssistantMessage('Consent was not provided, so this chat cannot submit the triage summary.', 'warning')
        );
      }
      return;
    }

    this.optionsState.set(response.options);
    this.inputState.set(response.input ?? null);
    this.currentQuestionIdState.set(response.nextStep);
  }

  private toDentallySimulationResult(response: TriageSubmitResponse): DentallySimulationResult {
    return {
      scenario: this.toScenario(response),
      patientLookup: {
        status:
          response.dentally.patientMatchStatus === 'matched'
            ? 'found'
            : response.dentally.patientMatchStatus === 'multiple'
              ? 'multiple'
              : 'not-found',
        message: `Patient match status: ${response.dentally.patientMatchStatus}.`,
      },
      appointmentLookup: {
        status: response.dentally.appointmentStatus,
        message: `Appointment status: ${response.dentally.appointmentStatus}.`,
      },
      writeResult: {
        status: response.dentally.writeStatus,
        message: `Write status: ${response.dentally.writeStatus}.`,
      },
      submissionReference: response.submissionId,
      submittedAt: new Date().toISOString(),
    };
  }

  private getSelectedDevScenario(): DentallySimulationResult['scenario'] | undefined {
    return this.devMockScenarios.enabled ? this.devMockScenarios.selectedScenario() : undefined;
  }

  private toScenario(response: TriageSubmitResponse): DentallySimulationResult['scenario'] {
    if (response.dentally.patientMatchStatus === 'multiple') return 'multiple-matches';
    if (response.dentally.patientMatchStatus === 'not-found') return 'no-match';
    if (response.dentally.appointmentStatus === 'missing') return 'appointment-missing';
    if (response.dentally.writeStatus === 'failure') return 'write-failure';
    return this.getSelectedDevScenario() ?? 'write-success';
  }

  private async prepareVoiceText(text: string): Promise<string> {
    if (!environment.enableBackendApi) {
      return text;
    }

    const response = await firstValueFrom(this.voiceApi.speak(text).pipe(timeout(1500), catchError(() => of(null))));
    return response?.text ?? text;
  }

  private createId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
