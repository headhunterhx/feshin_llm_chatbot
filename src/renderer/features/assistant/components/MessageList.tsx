import React, { useEffect, useRef } from 'react';

import { ActionIcon, Box, Flex, Group, Paper, Text } from '@mantine/core';
import { generatePath, useNavigate } from 'react-router';

import { Icon } from '/@/shared/components/icon/icon';
import { ScrollArea } from '/@/shared/components/scroll-area/scroll-area';
import type { AssistantChatMessage } from '/@/shared/types/assistant';
import { openCreatePrefilledPlaylistModal } from '/@/renderer/features/playlists/components/create-playlist-form';
import { AppRoute } from '/@/renderer/router/routes';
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
  const navigate = useNavigate();
  const { addToQueueByType, setQueue } = usePlayerActions();
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const messageList = messageListRef.current;
    messageList?.scrollTo({ behavior: 'smooth', top: messageList.scrollHeight });
  }, [messages, searchResults]);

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
    openCreatePrefilledPlaylistModal(server, tracks, undefined, (playlistId) => {
      navigate(
        generatePath(AppRoute.PLAYLISTS_DETAIL_SONGS, { playlistId }),
      );
    });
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
    <ScrollArea
      ref={messageListRef}
      tabIndex={0}
      aria-label="Conversation messages"
      style={{
        flex: 1,
        height: 'auto',
        minHeight: 0,
        padding: '1rem',
      }}
    >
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
                  <Icon icon="user" size={20} style={{ marginRight: '0.5rem' }} />
                ) : (
                  <Icon icon="related" size={20} style={{ marginRight: '0.5rem' }} />
                )}
                <Text fw={600}>
                  {isUser ? 'You' : 'Assistant'}
                </Text>
              </Box>
              <Text>{message.content}</Text>

              {message.toolCalls && message.toolCalls.length > 0 && (
                <Box style={{ marginTop: '0.5rem' }}>
                  <Text size="sm" fw={500}>Tools called:</Text>
                  {message.toolCalls.map((toolCall, i) => (
                    <Text key={i} size="sm">
                      • {toolCall.function.name}
                    </Text>
                  ))}
                </Box>
              )}

            </Paper>
          );
      })}
      {searchResults && searchResults.length > 0 && (
          <Paper
            shadow="xs"
            p="md"
            radius="md"
            style={{
              marginBottom: '1rem',
              backgroundColor: 'var(--theme-colors-background)',
              color: 'var(--theme-colors-foreground)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '24rem',
              minHeight: 0,
              overflow: 'hidden',
            }}
          >
            <Box style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
              <Icon icon="related" size={20} style={{ marginRight: '0.5rem' }} />
              <Text fw={600}>Playlist results</Text>
            </Box>
            <Group gap="xs" mb="sm">
              <ActionIcon
                variant="filled"
                size="lg"
                aria-label="Play all search results"
                onClick={() => handlePlay(searchResults)}
              >
                <Icon icon="mediaPlay" size={18} />
              </ActionIcon>
              <ActionIcon
                variant="light"
                size="lg"
                aria-label="Save all search results as playlist"
                onClick={() => handleSavePlaylist(searchResults)}
              >
                <Icon icon="playlistAdd" size={18} />
              </ActionIcon>
              <ActionIcon
                variant="light"
                size="lg"
                aria-label="Play all search results next"
                onClick={() => handleQueueAction(searchResults, Play.NEXT)}
              >
                <Icon icon="mediaNext" size={18} />
              </ActionIcon>
              <ActionIcon
                variant="light"
                size="lg"
                aria-label="Add all search results last"
                onClick={() => handleQueueAction(searchResults, Play.LAST)}
              >
                <Icon icon="mediaNext" size={18} />
              </ActionIcon>
            </Group>
            <ScrollArea
              aria-label="Playlist track results"
              style={{ maxHeight: '18rem', minHeight: 0 }}
              tabIndex={0}
            >
              <Group gap="xs" style={{ flexWrap: 'wrap', marginTop: '0.5rem' }}>
                {searchResults.map((track: Song) => (
                  <Paper
                    key={track.id}
                    p="sm"
                    radius="md"
                    style={{
                      width: '100%',
                      maxWidth: 300,
                      backgroundColor: 'var(--theme-colors-surface)',
                      color: 'var(--theme-colors-surface-foreground)',
                      border: '1px solid var(--theme-colors-border)',
                    }}
                  >
                    <Flex justify="space-between" align="center">
                      <Box>
                        <Text size="md" fw={600}>{track.name}</Text>
                        <Text size="sm" color="var(--theme-colors-foreground-muted)">{track.artistName}</Text>
                        <Text size="sm" color="var(--theme-colors-foreground-muted)">{track.album}</Text>
                        {track.bpm !== null && (
                          <Text size="sm" color="var(--theme-colors-foreground-muted)">{`${track.bpm} BPM`}</Text>
                        )}
                      </Box>
                      <Group gap="xs">
                        <ActionIcon
                          variant="light"
                          size="sm"
                          aria-label="Play track"
                          onClick={() => handlePlay([track])}
                        >
                          <Icon icon="mediaPlay" size={16} />
                        </ActionIcon>
                        <ActionIcon
                          variant="light"
                          size="sm"
                          aria-label="Save track as playlist"
                          onClick={() => handleSavePlaylist([track])}
                        >
                          <Icon icon="playlistAdd" size={16} />
                        </ActionIcon>
                      </Group>
                    </Flex>
                  </Paper>
                ))}
              </Group>
            </ScrollArea>
          </Paper>
      )}
    </ScrollArea>
  );
};