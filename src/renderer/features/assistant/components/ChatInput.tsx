import React, { useRef, useEffect } from 'react';

import { Button, Flex, Textarea } from '@mantine/core';

import { Icon } from '/@/shared/components/icon/icon';
import { useAssistantStore } from '../store';

interface ChatInputProps {
  onSubmit: (message: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSubmit, isLoading }) => {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { input, setInput } = useAssistantStore();

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input);
      setInput('');
    }
  };

  return (
    <Flex component="form" onSubmit={handleSubmit} gap="sm" align="end">
      <Textarea
        autosize
        maxRows={6}
        minRows={1}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }
        }}
        ref={inputRef}
        placeholder="Ask for music... (Shift+Enter for a new line)"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        disabled={isLoading}
        style={{ flex: 1 }}
      />
      <Button
        type="submit"
        disabled={!input.trim() || isLoading}
        variant="gradient"
        gradient={{ from: 'blue', to: 'cyan' }}
      >
        <Icon icon="arrowRight" size={18} />
      </Button>
    </Flex>
  );
};