export type DetectedLanguage = 'english' | 'tagalog' | 'taglish';

export type AppView = 'listen' | 'breathe' | 'support' | 'about';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  crisisDetected?: boolean;
  detectedLanguage?: DetectedLanguage;
}

export interface HelplineItem {
  id: string;
  region: string;
  name: string;
  description: string;
  channels: Array<{
    label: string;
    value: string;
    href: string;
    copyValue?: string;
  }>;
  availability: string;
}

export interface ConversationStarter {
  id: string;
  languageLabel: string;
  prompt: string;
}
