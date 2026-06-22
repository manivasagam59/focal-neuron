import { apiFetch, BASE_URL } from './apiInstance';
import type { Notebook, NotePage, Flashcard, PrepCollection, PrepQuestion, CalendarEvent } from '../types';
import type { Habit, HabitLog } from '../types/habitTypes';


export const apiService = {
  // --- Authentication ---
  register: async (username: string, password: string, email?: string) => {
    return apiFetch<{ id: string; username: string; email?: string }>('/auth/register', {
      method: 'POST',
      data: { username, password, email },
    });
  },

  login: async (username: string, password: string) => {
    return apiFetch<{
      access_token: string;
      token_type: string;
      user: { id: string; username: string; email?: string };
    }>('/auth/login', {
      method: 'POST',
      data: { username, password },
    });
  },

  getMe: async () => {
    return apiFetch<{ id: string; username: string; email?: string }>('/auth/me');
  },

  // --- Notebooks ---
  getNotebooks: async (): Promise<Notebook[]> => {
    return apiFetch<Notebook[]>('/notebooks');
  },

  createNotebook: async (notebook: {
    title: string;
    description: string;
    icon: string;
    keywords?: string[];
  }): Promise<Notebook> => {
    return apiFetch<Notebook>('/notebooks', {
      method: 'POST',
      data: notebook,
    });
  },

  updateNotebook: async (
    id: string,
    notebook: {
      title?: string;
      description?: string;
      icon?: string;
      keywords?: string[];
    }
  ): Promise<Notebook> => {
    return apiFetch<Notebook>(`/notebooks/${id}`, {
      method: 'PUT',
      data: notebook,
    });
  },

  deleteNotebook: async (id: string): Promise<void> => {
    return apiFetch<void>(`/notebooks/${id}`, {
      method: 'DELETE',
    });
  },

  // --- Note Pages (Topics) ---
  createPage: async (
    notebookId: string,
    page: { title: string; content?: string }
  ): Promise<NotePage> => {
    return apiFetch<NotePage>(`/notebooks/${notebookId}/pages`, {
      method: 'POST',
      data: page,
    });
  },

  updatePage: async (
    notebookId: string,
    pageId: string,
    page: { title?: string; content?: string }
  ): Promise<NotePage> => {
    return apiFetch<NotePage>(`/notebooks/${notebookId}/pages/${pageId}`, {
      method: 'PUT',
      data: page,
    });
  },

  deletePage: async (notebookId: string, pageId: string): Promise<void> => {
    return apiFetch<void>(`/notebooks/${notebookId}/pages/${pageId}`, {
      method: 'DELETE',
    });
  },

  reorderPages: async (
    notebookId: string,
    pageIds: string[]
  ): Promise<NotePage[]> => {
    return apiFetch<NotePage[]>(`/notebooks/${notebookId}/reorder`, {
      method: 'PUT',
      data: { page_ids: pageIds },
    });
  },

  // --- Flashcards ---
  createFlashcard: async (
    notebookId: string,
    flashcard: { question: string; answer: string }
  ): Promise<Flashcard> => {
    return apiFetch<Flashcard>(`/notebooks/${notebookId}/flashcards`, {
      method: 'POST',
      data: flashcard,
    });
  },

  deleteFlashcard: async (
    notebookId: string,
    flashcardId: string
  ): Promise<void> => {
    return apiFetch<void>(`/notebooks/${notebookId}/flashcards/${flashcardId}`, {
      method: 'DELETE',
    });
  },

  updateProfile: async (data: {
    username?: string;
    email?: string;
    avatar?: string;
    current_password?: string;
    new_password?: string;
  }) => {
    return apiFetch<{ id: string; username: string; email?: string; avatar?: string }>('/auth/update', {
      method: 'PUT',
      data,
    });
  },

  uploadAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<{ avatar_url: string }>('/auth/avatar', {
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // --- Quick Notes ---
  getQuickNotes: async () => {
    return apiFetch<any[]>('/quick-notes');
  },

  createQuickNote: async (note: {
    title: string;
    content?: string;
    color?: string;
    pinned?: boolean;
  }) => {
    return apiFetch<any>('/quick-notes', {
      method: 'POST',
      data: note,
    });
  },

  updateQuickNote: async (
    id: string,
    note: {
      title?: string;
      content?: string;
      color?: string;
      pinned?: boolean;
    }
  ) => {
    return apiFetch<any>(`/quick-notes/${id}`, {
      method: 'PUT',
      data: note,
    });
  },

  deleteQuickNote: async (id: string) => {
    return apiFetch<void>(`/quick-notes/${id}`, {
      method: 'DELETE',
    });
  },

  // --- Task Groups ---
  getTaskGroups: async () => {
    return apiFetch<any[]>('/task-groups');
  },

  createTaskGroup: async (group: { name: string; color: string }) => {
    return apiFetch<any>('/task-groups', {
      method: 'POST',
      data: group,
    });
  },

  updateTaskGroup: async (id: string, group: { name?: string; color?: string }) => {
    return apiFetch<any>(`/task-groups/${id}`, {
      method: 'PUT',
      data: group,
    });
  },

  deleteTaskGroup: async (id: string) => {
    return apiFetch<void>(`/task-groups/${id}`, {
      method: 'DELETE',
    });
  },

  // --- Tasks ---
  getTasks: async () => {
    return apiFetch<any[]>('/tasks');
  },

  createTask: async (task: { title: string; notes?: string; groupId: string; completed?: boolean }) => {
    return apiFetch<any>('/tasks', {
      method: 'POST',
      data: task,
    });
  },

  updateTask: async (
    id: string,
    task: {
      title?: string;
      notes?: string;
      groupId?: string;
      completed?: boolean;
    }
  ) => {
    return apiFetch<any>(`/tasks/${id}`, {
      method: 'PUT',
      data: task,
    });
  },

  deleteTask: async (id: string) => {
    return apiFetch<void>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  // --- Habits / Routines ---
  getHabits: async (): Promise<Habit[]> => {
    return apiFetch<Habit[]>('/habits');
  },

  createHabit: async (habit: Omit<Habit, 'id' | 'createdAt'>): Promise<Habit> => {
    return apiFetch<Habit>('/habits', {
      method: 'POST',
      data: habit,
    });
  },

  updateHabit: async (id: string, habit: Partial<Habit>): Promise<Habit> => {
    return apiFetch<Habit>(`/habits/${id}`, {
      method: 'PUT',
      data: habit,
    });
  },

  deleteHabit: async (id: string): Promise<void> => {
    return apiFetch<void>(`/habits/${id}`, {
      method: 'DELETE',
    });
  },

  // --- Habit Logs ---
  getHabitLogs: async (): Promise<HabitLog[]> => {
    return apiFetch<HabitLog[]>('/habits/logs');
  },

  upsertHabitLog: async (log: HabitLog): Promise<HabitLog> => {
    return apiFetch<HabitLog>('/habits/logs', {
      method: 'POST',
      data: log,
    });
  },

  // --- FocalDrive ---
  getDriveItems: async (): Promise<any[]> => {
    return apiFetch<any[]>('/drive');
  },

  createFolder: async (folder: { name: string; parentId: string | null }): Promise<any> => {
    return apiFetch<any>('/drive/folders', {
      method: 'POST',
      data: { ...folder, type: 'folder' },
    });
  },

  moveDriveItem: async (id: string, parentId: string | null): Promise<any> => {
    return apiFetch<any>(`/drive/${id}/move`, {
      method: 'PUT',
      data: { parentId },
    });
  },

  uploadFile: async (
    file: File,
    parentId: string | null,
    onUploadProgress?: (progressEvent: any) => void
  ): Promise<any> => {
    const formData = new FormData();
    formData.append('file', file);
    if (parentId) {
      formData.append('parentId', parentId);
    }
    return apiFetch<any>('/drive/upload', {
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
  },

  renameDriveItem: async (id: string, name: string): Promise<any> => {
    return apiFetch<any>(`/drive/${id}`, {
      method: 'PUT',
      data: { name },
    });
  },

  deleteDriveItem: async (id: string): Promise<void> => {
    return apiFetch<void>(`/drive/${id}`, {
      method: 'DELETE',
    });
  },

  downloadDriveFile: async (id: string, fileName: string): Promise<void> => {
    const token = localStorage.getItem('study_board_token');
    const response = await fetch(`${BASE_URL}/drive/download/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error('Failed to download file');
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  },

  // --- Preparation Module ---
  getPrepCollections: async (): Promise<PrepCollection[]> => {
    return apiFetch<PrepCollection[]>('/prep/collections');
  },
  createPrepCollection: async (collection: { name: string; description: string }): Promise<PrepCollection> => {
    return apiFetch<PrepCollection>('/prep/collections', {
      method: 'POST',
      data: collection,
    });
  },
  updatePrepCollection: async (id: string, collection: { name?: string; description?: string }): Promise<PrepCollection> => {
    return apiFetch<PrepCollection>(`/prep/collections/${id}`, {
      method: 'PUT',
      data: collection,
    });
  },
  deletePrepCollection: async (id: string): Promise<void> => {
    return apiFetch<void>(`/prep/collections/${id}`, {
      method: 'DELETE',
    });
  },
  getPrepCollection: async (id: string): Promise<PrepCollection> => {
    return apiFetch<PrepCollection>(`/prep/collections/${id}`);
  },
  createPrepQuestion: async (
    collectionId: string,
    question: { type: 'mcq' | 'qa'; question: string; options: string[]; answer: string }
  ): Promise<PrepQuestion> => {
    return apiFetch<PrepQuestion>(`/prep/collections/${collectionId}/questions`, {
      method: 'POST',
      data: question,
    });
  },
  updatePrepQuestion: async (
    questionId: string,
    question: { type?: 'mcq' | 'qa'; question?: string; options?: string[]; answer?: string }
  ): Promise<PrepQuestion> => {
    return apiFetch<PrepQuestion>(`/prep/questions/${questionId}`, {
      method: 'PUT',
      data: question,
    });
  },
  deletePrepQuestion: async (questionId: string): Promise<void> => {
    return apiFetch<void>(`/prep/questions/${questionId}`, {
      method: 'DELETE',
    });
  },

  // --- Calendar ---
  getCalendarEvents: async (): Promise<CalendarEvent[]> => {
    return apiFetch<CalendarEvent[]>('/calendar/events');
  },

  createCalendarEvent: async (event: Omit<CalendarEvent, 'id' | 'user_id'>): Promise<CalendarEvent> => {
    return apiFetch<CalendarEvent>('/calendar/events', {
      method: 'POST',
      data: event,
    });
  },

  updateCalendarEvent: async (id: string, event: Partial<Omit<CalendarEvent, 'id' | 'user_id'>>): Promise<CalendarEvent> => {
    return apiFetch<CalendarEvent>(`/calendar/events/${id}`, {
      method: 'PUT',
      data: event,
    });
  },

  deleteCalendarEvent: async (id: string): Promise<void> => {
    return apiFetch<void>(`/calendar/events/${id}`, {
      method: 'DELETE',
    });
  },
};

