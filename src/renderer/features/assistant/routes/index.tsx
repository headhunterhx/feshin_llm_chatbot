import React, { useEffect, useState } from 'react';

import { Box, Container, LoadingOverlay, Alert } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

import { ChatWindow } from '../components/ChatWindow';
import { useAssistantStore } from '../store';
import { AssistantAPI } from '../api/assistant-api';
import { AssistantTool } from '../types';

interface AssistantRouteProps {
  // Props can be added as needed
}

export const AssistantRoute: React.FC<AssistantRouteProps> = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const {
    messages,
    isLoading: storeIsLoading,
    addMessage,
    setInput,
    setIsLoading,
    setConnected,
    setInitializing,
    setConnectionError: setStoreConnectionError
  } = useAssistantStore();

  // Initialize assistant when component mounts
  useEffect(() => {
    const initializeAssistant = async () => {
      setInitializing(true);
      setConnectionError(null);

      try {
        // Initialize assistant API - use mock mode for development
        const assistantAPI = AssistantAPI.getInstance();
        await assistantAPI.initialize(true); // true for mock mode

        setConnected(true);
        console.log('Assistant initialized successfully');
      } catch (error) {
        console.error('Failed to initialize assistant:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to connect to Ollama';
        setConnectionError(errorMessage);
        setStoreConnectionError(errorMessage);
        setConnected(false);
      } finally {
        setInitializing(false);
        setIsLoading(false);
      }
    };

    initializeAssistant();
  }, []);

  const handleSubmit = async (message: string) => {
    if (!message.trim()) return;

    // Add user message to chat
    addMessage({
      role: 'user',
      content: message,
    });

    // Clear input
    setInput('');

    try {
      setIsLoading(true);

      // Define available tools for the assistant
      const tools: AssistantTool[] = [
        {
          name: 'get_library_overview',
          description: 'Get an overview of your music library including genres, decades, and statistics',
          parameters: {},
        },
        {
          name: 'search_tracks',
          description: 'Search tracks in your library by various criteria like genre, artist, year, etc.',
          parameters: {
            genre: { type: 'string', description: 'Filter by genre' },
            yearRange: { type: 'object', description: 'Filter by year range (min, max)' },
            bpmRange: { type: 'object', description: 'Filter by BPM range (min, max)' },
            artists: { type: 'array', description: 'Filter by artist names' },
            starredOnly: { type: 'boolean', description: 'Only show starred tracks' },
            minPlays: { type: 'number', description: 'Minimum number of plays' },
            maxPlays: { type: 'number', description: 'Maximum number of plays' },
            limit: { type: 'number', description: 'Maximum number of results to return' },
          },
        }
      ];

      // In a real implementation, this would call the assistant API with:
      // 1. The messages so far
      // 2. The tools available
      // 3. Get back a response that might include tool calls
      // 4. Process tool calls and get results
      // 5. Send results back to the assistant for final response

      // For now, we'll simulate a response based on the tools
      setTimeout(() => {
        if (message.toLowerCase().includes('library') || message.toLowerCase().includes('overview')) {
          addMessage({
            role: 'assistant',
            content: "I can provide an overview of your music library. What would you like to know about it?",
          });
        } else if (message.toLowerCase().includes('search') || message.toLowerCase().includes('find')) {
          addMessage({
            role: 'assistant',
            content: "I can search your library for tracks. What kind of music are you looking for?",
          });
        } else {
          addMessage({
            role: 'assistant',
            content: "I've analyzed your request. I can help you find tracks that match your mood or time of day. Would you like me to search for some tracks?",
          });
        }
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Assistant chat error:', error);
      addMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request.',
      });
      setIsLoading(false);
    }
  };

  return (
    <Box style={{ height: '100%', position: 'relative' }}>
      <LoadingOverlay visible={isLoading || storeIsLoading} />

      {connectionError && (
        <Alert
          color="red"
          title="Connection Error"
          style={{ margin: '16px', zIndex: 100 }}
        >
          {connectionError}
        </Alert>
      )}

      <Container size="md" style={{ height: '100%' }}>
        <ChatWindow onSubmit={handleSubmit} />
      </Container>
    </Box>
  );
};