import { create } from 'zustand';

import type { AssistantChatMessage } from '/@/shared/types/assistant';
import type { Song } from '/@/shared/types/domain-types';

interface AssistantState {
  // Chat state
  messages: AssistantChatMessage[];
  isLoading: boolean;
  input: string;

  // Tools results
  searchResults: Song[] | null;

  // Connection status
  isConnected: boolean;
  isInitializing: boolean;
  connectionError: string | null;

  // Actions
  addMessage: (message: AssistantChatMessage) => void;
  setInput: (input: string) => void;
  setIsLoading: (loading: boolean) => void;
  setSearchResults: (results: Song[] | null) => void;
  clearChat: () => void;
  setConnected: (connected: boolean) => void;
  setInitializing: (initializing: boolean) => void;
  setConnectionError: (error: string | null) => void;
}

export const useAssistantStore = create<AssistantState>((set) => ({
  messages: [],
  isLoading: false,
  input: '',
  searchResults: null,
  isConnected: false,
  isInitializing: false,
  connectionError: null,

  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),

  setInput: (input) => set({ input }),

  setIsLoading: (isLoading) => set({ isLoading }),

  setSearchResults: (searchResults) => set({ searchResults }),

  clearChat: () => set({
    messages: [],
    input: '',
    searchResults: null
  }),

  setConnected: (isConnected) => set({ isConnected }),

  setInitializing: (isInitializing) => set({ isInitializing }),

  setConnectionError: (connectionError) => set({ connectionError })
}));