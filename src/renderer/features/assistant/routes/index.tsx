import React, { useEffect, useState } from 'react';

import { Alert, Box, Container, LoadingOverlay } from '@mantine/core';

import { ChatWindow } from '../components/ChatWindow';
import { useAssistantStore } from '../store';
import { AssistantAPI } from '../api/assistant-api';
import { api } from '/@/renderer/api';
import { useCurrentServer } from '/@/renderer/store';
import { logger } from '/@/renderer/utils/logger';
import type { AssistantChatMessage } from '/@/shared/types/assistant';
import type {
  AlbumArtist,
  Genre,
  Song,
  SongListQuery,
} from '/@/shared/types/domain-types';
import {
  AlbumArtistListSort,
  GenreListSort,
  SongListSort,
  SortOrder,
} from '/@/shared/types/domain-types';

export const AssistantRoute: React.FC = () => {
  const server = useCurrentServer();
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
    setConnectionError: setStoreConnectionError,
    setSearchResults,
  } = useAssistantStore();

  // Initialize assistant when component mounts
  useEffect(() => {
    const initializeAssistant = async () => {
      setInitializing(true);
      setConnectionError(null);

      try {
        const assistantAPI = AssistantAPI.getInstance();
        await assistantAPI.initialize();

        setConnected(true);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to connect to Ollama';
        setConnectionError(errorMessage);
        setStoreConnectionError(errorMessage);
        setConnected(false);
        logger.error('Failed to initialize assistant', { error });
      } finally {
        setInitializing(false);
        setIsLoading(false);
      }
    };

    initializeAssistant();
  }, []);

  const handleSubmit = async (message: string) => {
    if (!message.trim()) return;
    if (!server) {
      setConnectionError('No music server selected');
      return;
    }

    const userMessage: AssistantChatMessage = {
      role: 'user',
      content: message,
    };
    addMessage(userMessage);
    setInput('');

    try {
      setIsLoading(true);
      const assistantAPI = AssistantAPI.getInstance();
      const tools = await assistantAPI.getTools();
      const chatMessages: AssistantChatMessage[] = [
        {
          role: 'system',
          content:
            'You are a music assistant for the user local library only. Never invent songs or IDs. ' +
            'Call tools to find tracks, then answer with track IDs only from tool results. ' +
            'Use gentle rising 90-115 BPM for morning, 100-125 for focus, 70-100 for evening, ' +
            'and slow ambient for late night. Maximum 2 tracks per artist when mixing.',
        },
        ...messages,
        userMessage,
      ];

      let lastTracks: Song[] | null = null;
      for (let step = 0; step < 4; step++) {
        const result = await assistantAPI.chat({ messages: chatMessages, tools });
        chatMessages.push(result.message);

        if (!result.message.toolCalls?.length) {
          setSearchResults(lastTracks);
          addMessage({
            role: 'assistant',
            content: result.message.content,
            toolCalls: result.message.toolCalls,
          });
          setIsLoading(false);
          break;
        }

        for (const call of result.message.toolCalls) {
          const args = call.function.arguments;
          let output = '[]';

          if (call.function.name === 'get_library_overview') {
            const [genres, songs, artists] = await Promise.all([
              api.controller.getGenreList({
                apiClientProps: { serverId: server.id },
                query: {
                  limit: 100,
                  sortBy: GenreListSort.SONG_COUNT,
                  sortOrder: SortOrder.DESC,
                  startIndex: 0,
                },
              }),
              api.controller.getSongList({
                apiClientProps: { serverId: server.id },
                query: {
                  limit: 500,
                  sortBy: SongListSort.RELEASE_YEAR,
                  sortOrder: SortOrder.DESC,
                  startIndex: 0,
                },
              }),
              api.controller.getArtistList({
                apiClientProps: { serverId: server.id },
                query: {
                  limit: 20,
                  sortBy: AlbumArtistListSort.PLAY_COUNT,
                  sortOrder: SortOrder.DESC,
                  startIndex: 0,
                },
              }),
            ]);
            const overviewTracks = songs.items as Song[];
            const decades = [...new Set(
              overviewTracks
                .map((track) => track.year)
                .filter((year): year is number => typeof year === 'number')
                .map((year) => Math.floor(year / 10) * 10),
            )].sort((a, b) => b - a);
            output = JSON.stringify({
              decades,
              genres: (genres.items as Genre[]).map((genre) => genre.name),
              topArtists: (artists.items as AlbumArtist[]).map((artist) => ({
                artist: artist.name,
                trackCount: artist.songCount ?? 0,
              })),
              totalTracks: songs.totalRecordCount ?? overviewTracks.length,
            });
          }

          if (call.function.name === 'search_tracks') {
            const genres = await api.controller.getGenreList({
              apiClientProps: { serverId: server.id },
              query: {
                limit: 500,
                sortBy: GenreListSort.NAME,
                sortOrder: SortOrder.ASC,
                startIndex: 0,
              },
            });
            const requestedGenres = Array.isArray(args.genres)
              ? args.genres.filter((value): value is string => typeof value === 'string')
              : [];
            const requestedArtists = Array.isArray(args.artists)
              ? args.artists.filter((value): value is string => typeof value === 'string')
              : [];
            const genreIds = (genres.items as Genre[])
              .filter((genre) => requestedGenres.some((name) =>
                name.toLowerCase() === genre.name.toLowerCase()))
              .map((genre) => genre.id);
            const limit = typeof args.limit === 'number'
              ? Math.max(1, Math.min(50, Math.floor(args.limit)))
              : 50;
            const yearRange = Array.isArray(args.yearRange) ? args.yearRange : undefined;
            const query: SongListQuery = {
              favorite: args.starredOnly === true ? true : undefined,
              genreIds: genreIds.length > 0 ? genreIds : undefined,
              limit,
              maxYear:
                Array.isArray(yearRange) && typeof yearRange[1] === 'number'
                  ? yearRange[1]
                  : undefined,
              minYear:
                Array.isArray(yearRange) && typeof yearRange[0] === 'number'
                  ? yearRange[0]
                  : undefined,
              searchTerm: requestedArtists.join(' ') || undefined,
              sortBy: SongListSort.RANDOM,
              sortOrder: SortOrder.ASC,
              startIndex: 0,
            };
            const result = await api.controller.getSongList({
              apiClientProps: { serverId: server.id },
              query,
            });
            let tracks = result.items as Song[];
            if (requestedArtists.length > 0) {
              tracks = tracks.filter((track) =>
                requestedArtists.some((artist) =>
                  track.artistName.toLowerCase().includes(artist.toLowerCase()),
                ),
              );
            }
            const bpmRange = Array.isArray(args.bpmRange) ? args.bpmRange : undefined;
            if (bpmRange && typeof bpmRange[0] === 'number') {
              tracks = tracks.filter((track) =>
                track.bpm !== null && track.bpm >= bpmRange[0],
              );
            }
            if (bpmRange && typeof bpmRange[1] === 'number') {
              tracks = tracks.filter((track) =>
                track.bpm !== null && track.bpm <= bpmRange[1],
              );
            }
            if (typeof args.minPlays === 'number') {
              tracks = tracks.filter((track) => track.playCount >= args.minPlays!);
            }
            if (typeof args.maxPlays === 'number') {
              tracks = tracks.filter((track) => track.playCount <= args.maxPlays!);
            }
            tracks = tracks.slice(0, limit);
            lastTracks = tracks;
            setSearchResults(tracks);
            output = JSON.stringify(tracks.map((track) => ({
              album: track.album,
              artist: track.artistName,
              duration: track.duration,
              id: track.id,
              title: track.name,
              year: track.year,
            })));
          }

          chatMessages.push({
            role: 'tool',
            content: output,
            toolCallId: call.id,
            toolName: call.function.name,
          });
        }
      }
      setIsLoading(false);
    } catch (error) {
      logger.error('Assistant chat failed', { error });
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