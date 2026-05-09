import { ChatMessage, ChatOption } from './chat.models';

export interface AiAgentReply {
  message: ChatMessage;
  options?: ChatOption[];
}

export interface AiAgentIntro {
  messages: ChatMessage[];
  options: ChatOption[];
}
