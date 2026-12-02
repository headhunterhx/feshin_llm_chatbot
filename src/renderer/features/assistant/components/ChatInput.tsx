import React, { useState, useRef, useEffect } from 'react';

import { Button, Flex, TextInput } from '@mantine/core';

import { Icon } from '/@/shared/components/icon/icon';
import { useAssistantStore } from '../store';

interface ChatInputProps {
  onSubmit: (message: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSubmit, isLoading }) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { input, setInput } = useAssistantStore();

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSubmit(inputValue);
      setInputValue('');
      setInput('');
    }
  };

  return (
    <Flex component="form" onSubmit={handleSubmit} gap="sm" align="end">
      <TextInput
        ref={inputRef}
        placeholder="Ask for music..."
        value={inputValue}
        onChange={(e) => {
          setInputValue(e.target.value);
          setInput(e.target.value);
        }}
        disabled={isLoading}
        style={{ flex: 1 }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e as any);
          }
        }}
      />
      <Button
        type="submit"
        disabled={!inputValue.trim() || isLoading}
        variant="gradient"
        gradient={{ from: 'blue', to: 'cyan' }}
      >
        <Icon icon="arrowRight" size={18} />
      </Button>
    </Flex>
  );
};