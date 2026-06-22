export interface NotePage {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface Notebook {
  id: string;
  title: string;
  description: string;
  icon: string; // Emoji
  updatedAt: string;
  pages: NotePage[];
  flashcards?: Flashcard[];
  keywords?: string[];
}

export interface PrepQuestion {
  id: string;
  collection_id: string;
  type: 'mcq' | 'qa';
  question: string;
  options: string[];
  answer: string;
  createdAt: string;
  user_id: string;
}

export interface PrepCollection {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  user_id: string;
  questions: PrepQuestion[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  color: string;
  allDay: boolean;
  user_id?: string;
}
