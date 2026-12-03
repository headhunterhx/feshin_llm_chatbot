import React from 'react';

import { ActionIcon, Box, Button, Flex, Text, Title } from '@mantine/core';
import { useNavigate } from 'react-router';

import styles from './chat-window.module.css';

import { ChatInput } from './ChatInput';
import { MessageList } from './MessageList';
import { useAssistantStore } from '../store';
import { Icon } from '/@/shared/components/icon/icon';

const PROMPT_SUGGESTIONS = [
  'Play some Radiohead songs',
  'Make me a chill late-night mix with acoustic guitars',
  'Play the Game of Thrones soundtrack',
  'Find songs similar to an artist I like',
  'Recommend music based on my listening history',
];

interface ChatWindowProps {
  onSubmit: (message: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ onSubmit }) => {
  const { messages, isLoading, setInput } = useAssistantStore();
  const navigate = useNavigate();

  return (
    <Box className={styles.layout}>
      <Flex direction="column" className={styles.chat}>
        <Box style={{ textAlign: 'center', padding: '1rem' }}>
          <Flex align="center" justify="space-between">
            <ActionIcon aria-label="Go back" onClick={() => navigate(-1)} variant="subtle">
              <Icon icon="arrowLeft" />
            </ActionIcon>
            <Title order={2}>Music Assistant</Title>
            <Box style={{ width: 36 }} />
          </Flex>
          <Text c="dimmed" size="sm">Ask for music by mood or time of day</Text>
        </Box>

        <MessageList messages={messages} />

        <Box style={{ padding: '1rem' }}>
          <ChatInput onSubmit={onSubmit} isLoading={isLoading} />
        </Box>
      </Flex>

      <Box aria-label="Prompt suggestions" className={styles.promptPanel} component="aside">
        <Title order={4}>Prompt ideas</Title>
        <Text c="dimmed" size="sm" mb="sm">
          Select an idea to edit it in the chat box.
        </Text>
        <Box className={styles.promptList}>
          {PROMPT_SUGGESTIONS.map((prompt) => (
            <Button
              className={styles.promptButton}
              disabled={isLoading}
              fullWidth
              key={prompt}
              onClick={() => setInput(prompt)}
              styles={{ label: { textAlign: 'left', whiteSpace: 'normal' } }}
              type="button"
              variant="light"
            >
              {prompt}
            </Button>
          ))}
        </Box>
      </Box>
    </Box>
  );
};