export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface StoryPage {
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  audioBuffer?: AudioBuffer;
}

export interface Story {
  id: string;
  title: string;
  pages: StoryPage[];
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export enum AppView {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  CREATE_STORY = 'CREATE_STORY',
  READ_STORY = 'READ_STORY',
}