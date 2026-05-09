export type ChatRole = 'assistant' | 'user';
export type ChatMessageKind = 'default' | 'disclaimer' | 'warning' | 'status' | 'result';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  kind: ChatMessageKind;
  timestamp: string;
}

export interface ChatOption {
  id: string;
  label: string;
  value: string | number | boolean;
}

export type ChatInputType = 'text' | 'email' | 'tel' | 'date' | 'number';

export interface ChatInputConfig {
  questionId: string;
  label: string;
  placeholder?: string;
  inputType: ChatInputType;
}
