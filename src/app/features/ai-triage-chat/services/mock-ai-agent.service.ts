import { Injectable } from '@angular/core';
import { CLINIC_FAQ, FAQ_FALLBACK_MESSAGE, SEVERE_SAFETY_MESSAGE } from '../data/clinic-faq.data';
import { AiAgentIntro } from '../models/ai-agent.models';
import { ChatMessage, ChatOption } from '../models/chat.models';
import { TriageAnswers, TriageQuestion } from '../models/triage.models';

@Injectable({ providedIn: 'root' })
export class MockAiAgentService {
  buildWelcomeIntro(question: TriageQuestion): AiAgentIntro {
    return {
      messages: [
        this.createAssistantMessage(question.prompt),
        this.createAssistantMessage(
          'This is not a diagnosis. I can only guide approved triage questions and clinic FAQ answers.',
          'disclaimer'
        ),
      ],
      options: this.toChatOptions(question),
    };
  }

  buildQuestionPrompt(question: TriageQuestion): { message: ChatMessage; options: ChatOption[] } {
    return {
      message: this.createAssistantMessage(question.prompt),
      options: this.toChatOptions(question),
    };
  }

  buildInputPrompt(question: TriageQuestion): ChatMessage {
    return this.createAssistantMessage(question.prompt);
  }

  buildGeneralQuestionResponse(rawQuestion: string): ChatMessage {
    const normalised = rawQuestion.trim().toLowerCase();
    const faq = CLINIC_FAQ.find((entry) => entry.keywords.some((keyword) => normalised.includes(keyword)));

    if (faq) {
      return this.createAssistantMessage(`${faq.question} ${faq.answer}`);
    }

    return this.createAssistantMessage(FAQ_FALLBACK_MESSAGE, 'warning');
  }

  buildSevereWarningIfNeeded(answers: Partial<TriageAnswers>): ChatMessage | undefined {
    if (
      answers.swelling === 'severe' ||
      answers.difficultyBreathingOrSwallowing === true ||
      answers.bleeding === 'uncontrolled' ||
      answers.trauma === 'serious'
    ) {
      return this.createAssistantMessage(SEVERE_SAFETY_MESSAGE, 'warning');
    }

    return undefined;
  }

  createAssistantMessage(text: string, kind: ChatMessage['kind'] = 'default'): ChatMessage {
    return {
      id: this.createId('assistant'),
      role: 'assistant',
      text,
      kind,
      timestamp: new Date().toISOString(),
    };
  }

  private toChatOptions(question: TriageQuestion): ChatOption[] {
    return (question.options ?? []).map((option) => ({
      id: option.id,
      label: option.label,
      value: option.value,
    }));
  }

  private createId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  }
}
