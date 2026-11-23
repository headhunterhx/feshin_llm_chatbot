import React, { useEffect } from 'react';

import { Box, Container, Flex, Title } from '@mantine/core';

import { ChatInput } from './ChatInput';
import { MessageList } from './MessageList';
import { useAssistantStore } from '../store';

interface ChatWindowProps {
  onSubmit: (message: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ onSubmit }) => {
  const { messages, isLoading } = useAssistantStore();

  return (
    <Container size="md" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Flex direction="column" style={{ flex: 1, height: '100%' }}>
        <Box style={{ textAlign: 'center', padding: '1rem' }}>
          <Title order={2}>Music Assistant</Title>
          <p>Ask for music by mood or time of day</p>
        </Box>

        <MessageList messages={messages} />

        <Box style={{ padding: '1rem' }}>
          <ChatInput onSubmit={onSubmit} isLoading={isLoading} />
        </Box>
      </Flex>
    </Container>
  );
};