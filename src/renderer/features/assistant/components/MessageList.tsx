import React from 'react';

import { ActionIcon, Box, Flex, Group, Paper, Text } from '@mantine/core';
import { IconPlayerPlay, IconPlayerTrackNext, IconPlaylistAdd, IconRobot, IconUser } from '@tabler/icons-react';

import type { AssistantChatMessage } from '/@/shared/types/assistant';
import { openCreatePrefilledPlaylistModal } from '/@/renderer/features/playlists/components/create-playlist-form';
import { useCurrentServer, usePlayerActions } from '/@/renderer/store';
import { ConfirmModal, closeAllModals, openModal } from '/@/shared/components/modal/modal';
import type { Song } from '/@/shared/types/domain-types';
import { Play } from '/@/shared/types/types';
import { useAssistantStore } from '../store';

interface MessageListProps {
  messages: AssistantChatMessage[];
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const { searchResults } = useAssistantStore();
  const server = useCurrentServer();
  const { addToQueueByType, setQueue } = usePlayerActions();

  const handlePlay = (tracks: Song[]) => {
    openModal({
      title: 'Play assistant results?',
      children: (
        <ConfirmModal
          labels={{ cancel: 'Cancel', confirm: 'Play now' }}
          onConfirm={() => {
            closeAllModals();
            setQueue(tracks, 0, 0);
          }}
        >
          <Text>{`Replace the queue and play ${tracks.length} track${tracks.length === 1 ? '' : 's'}?`}</Text>
        </ConfirmModal>
      ),
    });
  };

  const handleSavePlaylist = (tracks: Song[]) => {
    if (!server) return;
    openCreatePrefilledPlaylistModal(server, tracks);
  };

  const handleQueueAction = (tracks: Song[], mode: Play) => {
    const isNext = mode === Play.NEXT;
    openModal({
      title: isNext ? 'Play these tracks next?' : 'Add these tracks last?',
      children: (
        <ConfirmModal
          labels={{ cancel: 'Cancel', confirm: isNext ? 'Play next' : 'Play last' }}
          onConfirm={() => {
            closeAllModals();
            addToQueueByType(tracks, mode);
          }}
        >
          <Text>{`${tracks.length} track${tracks.length === 1 ? '' : 's'} will be added ${isNext ? 'after the current track' : 'at the end of the queue'}.`}</Text>
        </ConfirmModal>
      ),
    });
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

            {!isUser && searchResults && searchResults.length > 0 && index === messages.length - 1 && (
              <Box style={{ marginTop: '1rem' }}>
                <Text size="sm" weight={500}>Search Results:</Text>
                <Group spacing="xs" mb="sm">
                  <ActionIcon
                    variant="filled"
                    size="lg"
                    aria-label="Play all search results"
                    onClick={() => handlePlay(searchResults)}
                  >
                    <IconPlayerPlay size={18} />
                  </ActionIcon>
                  <ActionIcon
                    variant="light"
                    size="lg"
                    aria-label="Save all search results as playlist"
                    onClick={() => handleSavePlaylist(searchResults)}
                  >
                    <IconPlaylistAdd size={18} />
                  </ActionIcon>
                  <ActionIcon
                    variant="light"
                    size="lg"
                    aria-label="Play all search results next"
                    onClick={() => handleQueueAction(searchResults, Play.NEXT)}
                  >
                    <IconPlayerTrackNext size={18} />
                  </ActionIcon>
                  <ActionIcon
                    variant="light"
                    size="lg"
                    aria-label="Add all search results last"
                    onClick={() => handleQueueAction(searchResults, Play.LAST)}
                  >
                    <IconPlayerTrackNext size={18} />
                  </ActionIcon>
                </Group>
                <Group spacing="xs" style={{ flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {searchResults.map((track: Song, idx: number) => (
                    <Paper key={idx} p="sm" radius="md" style={{ width: '100%', maxWidth: 300 }}>
                      <Flex justify="space-between" align="center">
                        <Box>
                          <Text size="sm" weight={600}>{track.name}</Text>
                          <Text size="xs" color="dimmed">{track.artistName}</Text>
                          <Text size="xs" color="dimmed">{track.album}</Text>
                          {track.bpm !== null && (
                            <Text size="xs" color="dimmed">{`${track.bpm} BPM`}</Text>
                          )}
                        </Box>
                        <Group spacing="xs">
                          <ActionIcon
                            variant="light"
                            size="sm"
                            aria-label="Play track"
                            onClick={() => handlePlay([track])}
                          >
                            <IconPlayerPlay size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="light"
                            size="sm"
                            aria-label="Save track as playlist"
                            onClick={() => handleSavePlaylist([track])}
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