import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  text: string;
  time: number;
  model: string;
  uniqueId: string;
}

export interface ChatSession {
  title: string;
  messages: Message[];
  createdAt: number;
  lastUpdated: number;
  isPinned: boolean;
  model: string;
}

interface ChatState {
  sessions: ChatSession[];
  currentSessionIndex: number;
  setSessions: (sessions: ChatSession[]) => void;
  addSession: (session: ChatSession) => void;
  updateSession: (index: number, session: ChatSession) => void;
  setCurrentSessionIndex: (index: number) => void;
  deleteSession: (index: number) => void;
  clearAllSessions: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      sessions: [],
      currentSessionIndex: -1,
      setSessions: (sessions) => set({ sessions }),
      addSession: (session) =>
        set((state) => ({
          sessions: [...state.sessions, session],
          currentSessionIndex: state.sessions.length,
        })),
      updateSession: (index, updatedSession) =>
        set((state) => {
          const newSessions = [...state.sessions];
          newSessions[index] = updatedSession;
          return { sessions: newSessions };
        }),
      setCurrentSessionIndex: (index) => set({ currentSessionIndex: index }),
      deleteSession: (index) =>
        set((state) => {
          const newSessions = [...state.sessions];
          newSessions.splice(index, 1);
          let newIdx = state.currentSessionIndex;
          if (index === state.currentSessionIndex) {
            newIdx = newSessions.length - 1;
          } else if (index < state.currentSessionIndex) {
            newIdx--;
          }
          return { sessions: newSessions, currentSessionIndex: newIdx };
        }),
      clearAllSessions: () => set({ sessions: [], currentSessionIndex: -1 }),
    }),
    {
      name: 'wormgpt-chats',
    }
  )
);
