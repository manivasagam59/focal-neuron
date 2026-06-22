import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Notebook, NotePage, Flashcard } from '../types';
import { apiService } from '../service/apiService';

interface User {
  id: string;
  username: string;
  email?: string;
  avatar?: string;
}

interface NotebookContextType {
  notebooks: Notebook[];
  addNotebook: (title: string, description: string, icon: string, keywords?: string[]) => Promise<string>;
  updateNotebook: (updatedNb: Notebook) => Promise<void>;
  deleteNotebook: (id: string) => Promise<void>;
  // Auth state
  user: User | null;
  token: string | null;
  authLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, email?: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: {
    username?: string;
    email?: string;
    avatar?: string;
    current_password?: string;
    new_password?: string;
  }) => Promise<void>;
  uploadAvatar: (file: File) => Promise<string>;
  // Page / Note helpers so that changes can be persisted through context directly
  addPage: (notebookId: string, title: string, content?: string) => Promise<NotePage>;
  updatePage: (notebookId: string, pageId: string, title?: string, content?: string) => Promise<void>;
  deletePage: (notebookId: string, pageId: string) => Promise<void>;
  reorderPages: (notebookId: string, pageIds: string[]) => Promise<void>;
  addFlashcard: (notebookId: string, question: string, answer: string) => Promise<void>;
  deleteFlashcard: (notebookId: string, flashcardId: string) => Promise<void>;
  // Modal states
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  isEditModalOpen: boolean;
  setIsEditModalOpen: (open: boolean) => void;
  editingNotebook: Notebook | null;
  setEditingNotebook: (nb: Notebook | null) => void;
  pageTitle: string;
  setPageTitle: (title: string) => void;
}

const NotebookContext = createContext<NotebookContextType | undefined>(undefined);

const DUMMY_NOTEBOOKS: Notebook[] = [
  {
    id: 'nb_se',
    title: 'Software Engineering',
    description: 'Notes on System Design patterns, decoupling protocols, and scalable microservices architectures.',
    icon: 'code',
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    pages: [
      {
        id: 'p_sd',
        title: 'System Design Basics',
        content: 'System Design focuses on defining product architecture, database models, interfaces, and scaling metrics.\n\nKey Concepts:\n1. Vertical Scaling: Add more power (CPU, RAM) to an existing machine.\n2. Horizontal Scaling: Add more machines to the network to distribute workload.\n3. Load Balancer: Distributes incoming network traffic across multiple servers.',
        updatedAt: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'p_dp',
        title: 'Design Patterns Summary',
        content: 'Design patterns are repeatable solutions to common software problems.\n\nCategories:\n1. Creational (e.g., Singleton, Factory, Builder)\n2. Structural (e.g., Adapter, Decorator, Facade)\n3. Behavioral (e.g., Observer, Strategy, Command)',
        updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ]
  },
  {
    id: 'nb_py',
    title: 'Python Study Room',
    description: 'Review asynchronous operations, event loops, generator functions, and advanced collection libraries.',
    icon: 'python',
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    pages: [
      {
        id: 'p_py_async',
        title: 'Asyncio Basics',
        content: 'Python uses the `asyncio` library to write concurrent code using the async/await syntax.\n\nExample:\n```python\nimport asyncio\n\nasync def main():\n    print("Hello")\n    await asyncio.sleep(1)\n    print("World")\n\nasyncio.run(main())\n```',
        updatedAt: new Date(Date.now() - 3600000 * 24).toISOString()
      }
    ]
  },
  {
    id: 'nb_web',
    title: 'Web Dev & React 19',
    description: 'React compiler setups, CSS layouts, Tailwind config systems, and WebSocket integration notes.',
    icon: 'web',
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    pages: [
      {
        id: 'p_r19',
        title: 'React 19 Concurrent updates',
        content: 'React 19 introduces automatic memoization through React Compiler, simplifies server actions, and enhances resource loading APIs.\n\nNew hooks like `use` enable loading promises inline inside components. Form states are easily managed with the new Actions API.',
        updatedAt: new Date(Date.now() - 3600000 * 12).toISOString()
      }
    ]
  }
];

export const NotebookProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pageTitle, setPageTitle] = useState<string>('FocalNeuron');
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('study_board_token'));
  const [authLoading, setAuthLoading] = useState(true);
  
  const [notebooks, setNotebooks] = useState<Notebook[]>(() => {
    const local = localStorage.getItem('study_board_guest_notebooks');
    return local ? JSON.parse(local) : DUMMY_NOTEBOOKS;
  });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingNotebook, setEditingNotebook] = useState<Notebook | null>(null);

  // Auto-save to localStorage in guest mode
  useEffect(() => {
    if (!token) {
      localStorage.setItem('study_board_guest_notebooks', JSON.stringify(notebooks));
    }
  }, [notebooks, token]);

  // Load user data and synchronized notebooks on mount / token change
  useEffect(() => {
    const initializeAuthAndData = async () => {
      if (token) {
        try {
          setAuthLoading(true);
          const userData = await apiService.getMe();
          setUser(userData);
          const cloudNotebooks = await apiService.getNotebooks();
          setNotebooks(cloudNotebooks);
        } catch (err) {
          console.error('Error fetching cloud data, logging out:', err);
          logout();
        } finally {
          setAuthLoading(false);
        }
      } else {
        setUser(null);
        setAuthLoading(false);
        // Reset to guest notebooks
        const local = localStorage.getItem('study_board_guest_notebooks');
        setNotebooks(local ? JSON.parse(local) : DUMMY_NOTEBOOKS);
      }
    };
    initializeAuthAndData();
  }, [token]);

  // --- Auth Handlers ---
  const login = async (username: string, password: string) => {
    const data = await apiService.login(username, password);
    localStorage.setItem('study_board_token', data.access_token);
    setToken(data.access_token);
    setUser(data.user);
  };

  const register = async (username: string, password: string, email?: string) => {
    await apiService.register(username, password, email);
    await login(username, password);
  };

  const logout = () => {
    localStorage.removeItem('study_board_token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (data: {
    username?: string;
    email?: string;
    avatar?: string;
    current_password?: string;
    new_password?: string;
  }) => {
    const updated = await apiService.updateProfile(data);
    setUser(updated);
  };

  const uploadAvatar = async (file: File): Promise<string> => {
    const res = await apiService.uploadAvatar(file);
    setUser(prev => prev ? { ...prev, avatar: res.avatar_url } : null);
    return res.avatar_url;
  };

  // --- Notebook CRUD Handlers ---
  const addNotebook = async (
    title: string,
    description: string,
    icon: string,
    keywords?: string[]
  ): Promise<string> => {
    if (token) {
      const newNb = await apiService.createNotebook({
        title,
        description,
        icon,
        keywords,
      });
      setNotebooks(prev => [newNb, ...prev]);
      return newNb.id;
    } else {
      const id = 'nb_' + Date.now();
      const newNb: Notebook = {
        id,
        title,
        description,
        icon,
        keywords: keywords || [],
        updatedAt: new Date().toISOString(),
        pages: [],
      };
      setNotebooks(prev => [newNb, ...prev]);
      return id;
    }
  };

  const updateNotebook = async (updatedNb: Notebook) => {
    if (token) {
      const synced = await apiService.updateNotebook(updatedNb.id, {
        title: updatedNb.title,
        description: updatedNb.description,
        icon: updatedNb.icon,
        keywords: updatedNb.keywords,
      });
      // Merge child arrays that API update doesn't take directly
      const merged = { ...synced, pages: updatedNb.pages, flashcards: updatedNb.flashcards };
      setNotebooks(prev => prev.map(nb => nb.id === updatedNb.id ? merged : nb));
    } else {
      setNotebooks(prev => prev.map(nb => nb.id === updatedNb.id ? updatedNb : nb));
    }
  };

  const deleteNotebook = async (id: string) => {
    if (token) {
      await apiService.deleteNotebook(id);
    }
    setNotebooks(prev => prev.filter(nb => nb.id !== id));
  };

  // --- Note Pages (Topics) CRUD Handlers ---
  const addPage = async (notebookId: string, title: string, content: string = ''): Promise<NotePage> => {
    if (token) {
      const newPage = await apiService.createPage(notebookId, { title, content });
      // Reload notebooks to sync local state order
      const cloudNotebooks = await apiService.getNotebooks();
      setNotebooks(cloudNotebooks);
      return newPage;
    } else {
      const newPage: NotePage = {
        id: 'p_' + Date.now(),
        title,
        content,
        updatedAt: new Date().toISOString(),
      };
      setNotebooks(prev =>
        prev.map(nb =>
          nb.id === notebookId
            ? { ...nb, pages: [...nb.pages, newPage], updatedAt: new Date().toISOString() }
            : nb
        )
      );
      return newPage;
    }
  };

  const updatePage = async (notebookId: string, pageId: string, title?: string, content?: string) => {
    if (token) {
      await apiService.updatePage(notebookId, pageId, { title, content });
      const cloudNotebooks = await apiService.getNotebooks();
      setNotebooks(cloudNotebooks);
    } else {
      setNotebooks(prev =>
        prev.map(nb => {
          if (nb.id !== notebookId) return nb;
          const updatedPages = nb.pages.map(p =>
            p.id === pageId
              ? {
                  ...p,
                  title: title !== undefined ? title : p.title,
                  content: content !== undefined ? content : p.content,
                  updatedAt: new Date().toISOString(),
                }
              : p
          );
          return { ...nb, pages: updatedPages, updatedAt: new Date().toISOString() };
        })
      );
    }
  };

  const deletePage = async (notebookId: string, pageId: string) => {
    if (token) {
      await apiService.deletePage(notebookId, pageId);
      const cloudNotebooks = await apiService.getNotebooks();
      setNotebooks(cloudNotebooks);
    } else {
      setNotebooks(prev =>
        prev.map(nb => {
          if (nb.id !== notebookId) return nb;
          return {
            ...nb,
            pages: nb.pages.filter(p => p.id !== pageId),
            updatedAt: new Date().toISOString(),
          };
        })
      );
    }
  };

  const reorderPages = async (notebookId: string, pageIds: string[]) => {
    if (token) {
      await apiService.reorderPages(notebookId, pageIds);
      const cloudNotebooks = await apiService.getNotebooks();
      setNotebooks(cloudNotebooks);
    } else {
      setNotebooks(prev =>
        prev.map(nb => {
          if (nb.id !== notebookId) return nb;
          const pagesMap = new Map(nb.pages.map(p => [p.id, p]));
          const reordered = pageIds.map(id => pagesMap.get(id)).filter(Boolean) as NotePage[];
          return { ...nb, pages: reordered, updatedAt: new Date().toISOString() };
        })
      );
    }
  };

  // --- Flashcards CRUD Handlers ---
  const addFlashcard = async (notebookId: string, question: string, answer: string) => {
    if (token) {
      await apiService.createFlashcard(notebookId, { question, answer });
      const cloudNotebooks = await apiService.getNotebooks();
      setNotebooks(cloudNotebooks);
    } else {
      const newFc: Flashcard = {
        id: 'fc_' + Date.now(),
        question,
        answer,
      };
      setNotebooks(prev =>
        prev.map(nb => {
          if (nb.id !== notebookId) return nb;
          const cards = nb.flashcards || [];
          return { ...nb, flashcards: [...cards, newFc], updatedAt: new Date().toISOString() };
        })
      );
    }
  };

  const deleteFlashcard = async (notebookId: string, flashcardId: string) => {
    if (token) {
      await apiService.deleteFlashcard(notebookId, flashcardId);
      const cloudNotebooks = await apiService.getNotebooks();
      setNotebooks(cloudNotebooks);
    } else {
      setNotebooks(prev =>
        prev.map(nb => {
          if (nb.id !== notebookId) return nb;
          const cards = nb.flashcards || [];
          return {
            ...nb,
            flashcards: cards.filter(c => c.id !== flashcardId),
            updatedAt: new Date().toISOString(),
          };
        })
      );
    }
  };

  return (
    <NotebookContext.Provider
      value={{
        notebooks,
        addNotebook,
        updateNotebook,
        deleteNotebook,
        user,
        token,
        authLoading,
        login,
        register,
        logout,
        updateProfile,
        uploadAvatar,
        addPage,
        updatePage,
        deletePage,
        reorderPages,
        addFlashcard,
        deleteFlashcard,
        isCreateModalOpen,
        setIsCreateModalOpen,
        isEditModalOpen,
        setIsEditModalOpen,
        editingNotebook,
        setEditingNotebook,
        pageTitle,
        setPageTitle,
      }}
    >
      {children}
    </NotebookContext.Provider>
  );
};

export const useNotebookContext = () => {
  const context = useContext(NotebookContext);
  if (!context) {
    throw new Error('useNotebookContext must be used within a NotebookProvider');
  }
  return context;
};
