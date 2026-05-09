import { CLINIC_FAQ, FAQ_FALLBACK_MESSAGE, SAFETY_NOTICE, SEVERE_SAFETY_MESSAGE } from "../data/clinic-faq.data";
import { TRIAGE_QUESTIONS } from "../data/triage-questions.data";
import { ChatFlowStep, ChatMessageRequest, ChatMessageResponse } from "../models/chat.models";
import { TriageAnswers } from "../models/triage.models";
import { TriageScoringService } from "./triage-scoring.service";
import { TriageSummaryService } from "./triage-summary.service";

const BOOLEAN_QUESTIONS = new Set(["feverOrUnwell", "difficultyBreathingOrSwallowing", "knockedOutTooth", "brokenTooth", "lostFillingOrCrown", "consent"]);

export class MockAiAgentService {
  constructor(
    private readonly scoring = new TriageScoringService(),
    private readonly summaries = new TriageSummaryService()
  ) {}

  handleMessage(request: ChatMessageRequest): ChatMessageResponse {
    const sessionId = request.sessionId || `session_${Date.now()}`;
    const answers = { ...(request.answers ?? {}) } as Partial<TriageAnswers>;

    const answeredStep = this.resolveAnsweredStep(request, answers);
    if (answeredStep) {
      this.saveAnswer(answers, answeredStep, request);
    }

    if (answeredStep === "mainConcern" && answers.mainConcern === "general-question") {
      return this.response(sessionId, "Please type your question. I will only answer approved clinic FAQ topics.", [], answers, "generalQuestion", false, {
        questionId: "generalQuestion",
        label: "General question",
        placeholder: "Type your question",
        inputType: "text",
      });
    }

    if (request.currentStep === "generalQuestion" && request.message) {
      return this.answerGeneralQuestion(sessionId, request.message, answers);
    }

    const warning = this.severeWarning(answers);
    const next = this.nextQuestion(answers);

    if (!next) {
      const urgency = this.scoring.calculate(answers);
      const summary = this.summaries.create(answers, urgency);
      return {
        ...this.response(sessionId, `Triage complete. Urgency: ${urgency.level}. ${urgency.safetyNotice} ${urgency.safeNextStep}`, [], answers, null, true),
        messageKind: urgency.level === "RED" ? "warning" : "result",
        urgency,
        summary,
      };
    }

    const message = warning ? `${warning} ${next.prompt}` : next.prompt;
    return this.questionResponse(sessionId, message, next, answers);
  }

  private answerGeneralQuestion(sessionId: string, rawQuestion: string, answers: Partial<TriageAnswers>): ChatMessageResponse {
    const normalised = rawQuestion.trim().toLowerCase();
    const faq = CLINIC_FAQ.find((entry) => entry.keywords.some((keyword) => normalised.includes(keyword)));
    const message = faq ? `${faq.question} ${faq.answer}` : FAQ_FALLBACK_MESSAGE;
    const next = this.nextQuestion(answers);
    if (!next) return this.response(sessionId, message, [], answers, null, true);
    return this.questionResponse(sessionId, `${message} ${next.prompt}`, next, answers, faq ? "default" : "warning");
  }

  private questionResponse(
    sessionId: string,
    assistantMessage: string,
    question: ChatFlowStep,
    answers: Partial<TriageAnswers>,
    messageKind: "default" | "warning" = "default"
  ): ChatMessageResponse {
    if (question.mode === "input") {
      return this.response(sessionId, assistantMessage, [], answers, question.id, false, {
        questionId: question.id,
        label: question.prompt,
        placeholder: question.placeholder,
        inputType: question.inputType ?? "text",
      }, messageKind);
    }

    return this.response(sessionId, assistantMessage, [...(question.options ?? [])], answers, question.id, false, null, messageKind);
  }

  private response(
    sessionId: string,
    assistantMessage: string,
    options: ChatMessageResponse["options"],
    answers: Partial<TriageAnswers>,
    nextStep: string | null,
    isComplete: boolean,
    input: ChatMessageResponse["input"] = null,
    messageKind: ChatMessageResponse["messageKind"] = "default"
  ): ChatMessageResponse {
    return { sessionId, assistantMessage, messageKind, options, input, nextStep, answers, isComplete };
  }

  private resolveAnsweredStep(request: ChatMessageRequest, answers: Partial<TriageAnswers>): keyof TriageAnswers | null {
    if (request.currentStep && request.currentStep !== "generalQuestion") return request.currentStep as keyof TriageAnswers;
    const next = this.nextQuestion(answers);
    return next?.id ?? null;
  }

  private saveAnswer(answers: Partial<TriageAnswers>, questionId: keyof TriageAnswers, request: ChatMessageRequest): void {
    const question = TRIAGE_QUESTIONS.find((item) => item.id === questionId);
    const selected = question?.options?.find((option) => option.id === request.selectedOptionId);
    const rawValue = selected?.value ?? request.message;

    if (rawValue === undefined || rawValue === "") return;

    const value = questionId === "painScore" ? Number(rawValue) : BOOLEAN_QUESTIONS.has(questionId) ? rawValue === true || rawValue === "true" : rawValue;
    Object.assign(answers, { [questionId]: value });
  }

  private nextQuestion(answers: Partial<TriageAnswers>): ChatFlowStep | undefined {
    return TRIAGE_QUESTIONS.find((question) => {
      const value = answers[question.id];
      return value === undefined || value === null || value === "";
    });
  }

  private severeWarning(answers: Partial<TriageAnswers>): string | null {
    if (answers.swelling === "severe" || answers.difficultyBreathingOrSwallowing === true || answers.bleeding === "uncontrolled" || answers.trauma === "serious") {
      return SEVERE_SAFETY_MESSAGE;
    }
    if (answers.mainConcern && Object.keys(answers).length === 1) return SAFETY_NOTICE;
    return null;
  }
}
