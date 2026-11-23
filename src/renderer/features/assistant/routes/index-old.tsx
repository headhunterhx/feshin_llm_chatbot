import React, { useEffect, useState } from 'react';

import { Box, Container, LoadingOverlay } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

import { ChatWindow } from '../components/ChatWindow';
import { useAssistantStore } from '../store';

interface AssistantRouteProps {
  // Props can be added as needed
}

export const AssistantRoute: React.FC<AssistantRouteProps> = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const { messages, isLoading: storeIsLoading, addMessage, setInput, setIsLoading } = useAssistantStore();

  // Initialize tools when component mounts
  useEffect(() => {
    const initializeTools = async () => {
      try {
        // In a real implementation, this would fetch actual tools from the main process
        // For now we'll just set loading to false
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to initialize assistant tools:', error);
        setIsLoading(false);
      }
    };

    initializeTools();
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

      // In a real implementation, this would call the assistant API with:
      // 1. The messages so far
      // 2. The tools available
      // 3. Get back a response that might include tool calls
      // 4. Process tool calls and get results
      // 5. Send results back to the assistant for final response

      // For now, we'll simulate a response
      setTimeout(() => {
        addMessage({
          role: 'assistant',
          content: "I've analyzed your request. I can help you find tracks that match your mood or time of day. Would you like me to search for some tracks?",
        });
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
      <LoadingOverlay visible={isLoading} />
      <Container size="md" style={{ height: '100%' }}>
        <ChatWindow onSubmit={handleSubmit} />
      </Container>
    </Box>
  );
};