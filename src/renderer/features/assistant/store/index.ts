import { create } from 'zustand';

import type { AssistantChatMessage, GetLibraryOverviewResult, SearchTracksResult } from '/@/shared/types/assistant';

interface AssistantState {
  // Chat state
  messages: AssistantChatMessage[];
  isLoading: boolean;
  input: string;

  // Tools results
  libraryOverview: GetLibraryOverviewResult | null;
  searchResults: SearchTracksResult | null;

  // Connection status
  isConnected: boolean;
  isInitializing: boolean;
  connectionError: string | null;

  // Actions
  addMessage: (message: AssistantChatMessage) => void;
  setInput: (input: string) => void;
  setIsLoading: (loading: boolean) => void;
  setLibraryOverview: (overview: GetLibraryOverviewResult) => void;
  setSearchResults: (results: SearchTracksResult) => void;
  clearChat: () => void;
  setConnected: (connected: boolean) => void;
  setInitializing: (initializing: boolean) => void;
  setConnectionError: (error: string | null) => void;
}

export const useAssistantStore = create<AssistantState>((set) => ({
  messages: [],
  isLoading: false,
  input: '',
  libraryOverview: null,
  searchResults: null,
  isConnected: false,
  isInitializing: false,
  connectionError: null,

  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),

  setInput: (input) => set({ input }),

  setIsLoading: (isLoading) => set({ isLoading }),

  setLibraryOverview: (libraryOverview) => set({ libraryOverview }),

  setSearchResults: (searchResults) => set({ searchResults }),

  clearChat: () => set({
    messages: [],
    input: '',
    libraryOverview: null,
    searchResults: null
  }),

  setConnected: (isConnected) => set({ isConnected }),

  setInitializing: (isInitializing) => set({ isInitializing }),

  setConnectionError: (connectionError) => set({ connectionError })
}));