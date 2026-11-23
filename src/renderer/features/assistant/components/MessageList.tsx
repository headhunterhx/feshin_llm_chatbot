import React from 'react';

import { Box, Paper, Text, Button, Flex, ActionIcon, Group } from '@mantine/core';
import { IconUser, IconRobot, IconPlayerPlay, IconPlaylistAdd, IconX } from '@tabler/icons-react';

import type { AssistantChatMessage } from '/@/shared/types/assistant';
import { useAssistantStore } from '../store';

interface MessageListProps {
  messages: AssistantChatMessage[];
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const { setSearchResults, setLibraryOverview } = useAssistantStore();

  // Handle play action
  const handlePlay = (trackIds: string[]) => {
    console.log('Play tracks:', trackIds);
    // In a real implementation, this would call the player/queue store to play tracks
  };

  // Handle save as playlist action
  const handleSavePlaylist = (tracks: any[], name: string) => {
    console.log('Save playlist:', { tracks, name });
    // In a real implementation, this would create a playlist in the library
  };

  return (
    <Box style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
      {messages.map((message, index) => {
        const isUser = message.role === 'user';

        return (
          <Paper
            key={index}
            shadow="xs"
            p="md"
            radius="md"
            style={{
              marginBottom: '1rem',
              backgroundColor: isUser
                ? 'rgba(37, 99, 235, 0.1)'
                : 'rgba(241, 245, 249, 0.8)',
            }}
          >
            <Box style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
              {isUser ? (
                <IconUser size={20} style={{ marginRight: '0.5rem' }} />
              ) : (
                <IconRobot size={20} style={{ marginRight: '0.5rem' }} />
              )}
              <Text weight={600}>
                {isUser ? 'You' : 'Assistant'}
              </Text>
            </Box>
            <Text>{message.content}</Text>

            {/* Show action buttons for tool results */}
            {message.toolCalls && message.toolCalls.length > 0 && (
              <Box style={{ marginTop: '0.5rem' }}>
                <Text size="sm" weight={500}>Tools called:</Text>
                {message.toolCalls.map((toolCall, i) => (
                  <Text key={i} size="sm">
                    • {toolCall.function.name}
                  </Text>
                ))}
              </Box>
            )}

            {/* Show result cards for search results */}
            {message.searchResults && (
              <Box style={{ marginTop: '1rem' }}>
                <Text size="sm" weight={500}>Search Results:</Text>
                <Group spacing="xs" style={{ flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {(message.searchResults as any).tracks?.map((track: any, idx: number) => (
                    <Paper key={idx} p="sm" radius="md" style={{ width: '100%', maxWidth: 300 }}>
                      <Flex justify="space-between" align="center">
                        <Box>
                          <Text size="sm" weight={600}>{track.title}</Text>
                          <Text size="xs" color="dimmed">{track.artist}</Text>
                          <Text size="xs" color="dimmed">{track.album}</Text>
                        </Box>
                        <Group spacing="xs">
                          <ActionIcon
                            variant="light"
                            size="sm"
                            onClick={() => handlePlay([track.id])}
                          >
                            <IconPlayerPlay size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="light"
                            size="sm"
                            onClick={() => handleSavePlaylist([track], `Assistant Playlist ${idx + 1}`)}
                          >
                            <IconPlaylistAdd size={16} />
                          </ActionIcon>
                        </Group>
                      </Flex>
                    </Paper>
                  ))}
                </Group>
              </Box>
            )}
          </Paper>
        );
      })}
    </Box>
  );
};