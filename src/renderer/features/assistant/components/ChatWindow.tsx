import React from 'react';

import { ActionIcon, Box, Container, Flex, Title } from '@mantine/core';
import { useNavigate } from 'react-router';

import { ChatInput } from './ChatInput';
import { MessageList } from './MessageList';
import { useAssistantStore } from '../store';
import { Icon } from '/@/shared/components/icon/icon';

interface ChatWindowProps {
  onSubmit: (message: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ onSubmit }) => {
  const { messages, isLoading } = useAssistantStore();
  const navigate = useNavigate();

  return (
    <Container
      size="md"
      style={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}
    >
      <Flex direction="column" style={{ flex: 1, height: '100%', minHeight: 0 }}>
        <Box style={{ textAlign: 'center', padding: '1rem' }}>
          <Flex align="center" justify="space-between">
            <ActionIcon aria-label="Go back" onClick={() => navigate(-1)} variant="subtle">
              <Icon icon="arrowLeft" />
            </ActionIcon>
            <Title order={2}>Music Assistant</Title>
            <Box style={{ width: 36 }} />
          </Flex>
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