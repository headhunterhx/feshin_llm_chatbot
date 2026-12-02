import React, { useEffect, useState } from 'react';

import { Alert, Box, Container, LoadingOverlay, Text } from '@mantine/core';

import { ChatWindow } from '../components/ChatWindow';
import { useAssistantStore } from '../store';
import { AssistantAPI } from '../api/assistant-api';
import { api } from '/@/renderer/api';
import { useCurrentServer, usePlayerActions } from '/@/renderer/store';
import { logger } from '/@/renderer/utils/logger';
import { ConfirmModal, closeAllModals, openModal } from '/@/shared/components/modal/modal';
import type { AssistantChatMessage } from '/@/shared/types/assistant';
import type {
  AlbumArtist,
  Genre,
  Song,
  SongListQuery,
} from '/@/shared/types/domain-types';
import { Play } from '/@/shared/types/types';
import {
  AlbumArtistListSort,
  GenreListSort,
  SongListSort,
  SortOrder,
} from '/@/shared/types/domain-types';
import { filterTracksByBpm, type BpmRange } from '../api/bpm-filter';
import {
  readTrackTagsCache,
  writeTrackTagsCache,
  type TrackTags,
  filterTracksByTags,
} from '../api/track-tags';
import { useLastfmApiKey } from '/@/renderer/store/settings.store';

export const AssistantRoute: React.FC = () => {
  const server = useCurrentServer();
  const lastfmApiKey = useLastfmApiKey();
  const { addToQueueByType, setQueue } = usePlayerActions();
  const [isLoading, setIsLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const {
    messages,
    isLoading: storeIsLoading,
    addMessage,
    setInput,
    setIsLoading: setAssistantLoading,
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
    const previousMessage = messages[messages.length - 1];
    const previousUserMessage = [...messages].reverse().find((item) => item.role === 'user');
    const acceptsSearchSuggestion = /^(?:yes|yeah|sure|ok(?:ay)?|please|[1-9]\d*)\b/i.test(
      message.trim(),
    );
    const isMusicSearchFollowUp =
      acceptsSearchSuggestion &&
      previousMessage?.role === 'assistant' &&
      /\b(?:search|track|playlist|mix)\b/i.test(previousMessage.content) &&
      /\b(?:would you like|try|option|different approach)\b/i.test(previousMessage.content);
    const playlistRequestText =
      /\b(?:playlist|mix)\b/i.test(message)
        ? message
        : isMusicSearchFollowUp
          ? previousUserMessage?.content ?? ''
          : '';
    const explicitPlaylistSize = playlistRequestText.match(
      /\b(\d{1,3})\s*[- ]?\s*(?:songs?|tracks?)\b/i,
    );
    const desiredPlaylistSize = playlistRequestText
      ? explicitPlaylistSize
        ? Math.max(1, Math.min(50, Number(explicitPlaylistSize[1])))
        : 50
      : undefined;
    const shouldSearchTracks =
      /\b(?:playlist|mix|songs?|tracks?|music|recommend)\b/i.test(message) ||
      isMusicSearchFollowUp;
    addMessage(userMessage);
    setInput('');

    try {
      setAssistantLoading(true);
      const assistantAPI = AssistantAPI.getInstance();
      const tools = await assistantAPI.getTools();
      const chatMessages: AssistantChatMessage[] = [
        {
          role: 'system',
          content:
            'You can access the user\'s connected music library with the provided tools. ' +
            'For track recommendations, playlist requests, or requests to find songs, you must call search_tracks. ' +
            'For playlist or mix requests, return 50 tracks unless the user requests a different count. ' +
            'Never claim you cannot access the library or offer an external catalog. ' +
            'If a tool returns no matching tracks, say so plainly. Never invent songs or IDs. ' +
            'Use tools to find tracks, and only mention tracks returned by the tools. ' +
            'When you have enough results, stop calling tools and answer the user. ' +
            'Use get_track_features for BPM or server/Last.fm tags when search results need refinement. ' +
            'Use fewer vocal tracks, faster or slower ranges, and play_tracks next/last for refinement requests. ' +
            'Use gentle rising 90-115 BPM for morning, 100-125 for focus, 70-100 for evening, ' +
            'and slow ambient for late night. Maximum 2 tracks per artist when mixing.',
        },
        ...messages,
        userMessage,
      ];

      let lastTracks: Song[] | null = null;
      let searchedTracks = false;
      let genreFilterUnavailable = false;
      let bpmUnavailable = false;
      let tagMetadataUnavailable = false;
      let tagFilterUnmatched = false;
      let fallbackSearchUsed = false;
      let receivedFinalResponse = false;
      const getSearchResultMessage = () => {
        if (!lastTracks?.length) {
          return 'No tracks matched those filters in your connected library. Try broadening your request.';
        }

        const limitations: string[] = [];
        if (fallbackSearchUsed) {
          limitations.push('I used a fallback search because the assistant did not complete its mood search');
        }
        if (genreFilterUnavailable) {
          limitations.push('the requested genres are not in your library genre list, so these results use other filters only');
        }
        if (bpmUnavailable) {
          limitations.push('BPM data is missing, so I could not verify their tempo');
        }
        if (tagMetadataUnavailable) {
          limitations.push('mood tags are unavailable, so I could not verify the mood');
        } else if (tagFilterUnmatched) {
          limitations.push('no tracks matched the requested mood tags, so these results match the other filters only');
        }

        return limitations.length > 0
          ? `I found ${lastTracks.length} tracks in your connected library, but ${limitations.join(' and ')}. See the results below.`
          : `I found ${lastTracks.length} tracks in your connected library. See the results below.`;
      };

      for (let step = 0; step < 4; step++) {
        const result = await assistantAPI.chat({ messages: chatMessages, tools });
        chatMessages.push(result.message);
        const toolCalls = [...(result.message.toolCalls ?? [])];

        if (shouldSearchTracks && !searchedTracks && (!toolCalls.length || step === 3)) {
          toolCalls.push({
            function: {
              arguments: /\b(?:late[ -]?night|night)\b/i.test(message)
                ? { bpmRange: [70, 100], limit: desiredPlaylistSize ?? 50 }
                : { limit: desiredPlaylistSize ?? 50 },
              name: 'search_tracks',
            },
            id: `fallback-search-${step}`,
          });
          fallbackSearchUsed = true;
          chatMessages[chatMessages.length - 1] = {
            ...result.message,
            content: '',
            toolCalls,
          };
        }

        if (!toolCalls.length) {
          receivedFinalResponse = true;
          setSearchResults(lastTracks);
          addMessage({
            role: 'assistant',
            content: searchedTracks
              ? getSearchResultMessage()
              : result.message.content,
            toolCalls: result.message.toolCalls,
          });
          setAssistantLoading(false);
          break;
        }

        for (const call of toolCalls) {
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
            searchedTracks = true;
            genreFilterUnavailable = false;
            bpmUnavailable = false;
            tagMetadataUnavailable = false;
            tagFilterUnmatched = false;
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
            genreFilterUnavailable = requestedGenres.length > 0 && genreIds.length === 0;
            const limit = desiredPlaylistSize ?? (
              typeof args.limit === 'number'
                ? Math.max(1, Math.min(50, Math.floor(args.limit)))
                : 50
            );
            const yearRange = Array.isArray(args.yearRange) ? args.yearRange : undefined;
            const bpmRange = Array.isArray(args.bpmRange) ? args.bpmRange : undefined;
            const query: SongListQuery = {
              favorite: args.starredOnly === true ? true : undefined,
              genreIds: genreIds.length > 0 ? genreIds : undefined,
              limit: bpmRange ? 500 : limit,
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
            const libraryTrackIds = new Set(tracks.map((track) => track.id));
            tracks = tracks.filter((track) => libraryTrackIds.has(track.id));
            if (requestedArtists.length > 0) {
              tracks = tracks.filter((track) =>
                requestedArtists.some((artist) =>
                  track.artistName.toLowerCase().includes(artist.toLowerCase()),
                ),
              );
            }
            if (bpmRange && typeof bpmRange[0] === 'number') {
              if (typeof bpmRange[1] === 'number') {
                tracks = filterTracksByBpm(tracks, bpmRange as BpmRange);
                bpmUnavailable =
                  tracks.length > 0 && tracks.every((track) => track.bpm === null);
              }
            }
            if (typeof args.minPlays === 'number') {
              const minPlays = args.minPlays;
              tracks = tracks.filter((track) => track.playCount >= minPlays);
            }
            if (typeof args.maxPlays === 'number') {
              const maxPlays = args.maxPlays;
              tracks = tracks.filter((track) => track.playCount <= maxPlays);
            }
            const requestedTags = Array.isArray(args.tags)
              ? args.tags.filter((tag): tag is string => typeof tag === 'string')
              : [];
            if (requestedTags.length > 0) {
              const tagResult = await filterTracksByTags(server.id, tracks, requestedTags);
              if (tagResult.tracks.length === 0 && tracks.length > 0) {
                tagFilterUnmatched = true;
              } else {
                tracks = tagResult.tracks;
                tagMetadataUnavailable = tracks.length > 0 && !tagResult.metadataAvailable;
              }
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
              bpm: track.bpm,
            })));
          }

          if (call.function.name === 'get_track_features') {
            const trackIds = Array.isArray(args.trackIds)
              ? args.trackIds.filter((value): value is string => typeof value === 'string').slice(0, 50)
              : [];
            const features = await Promise.all(trackIds.map(async (trackId) => {
              const song = await api.controller.getSongDetail({
                apiClientProps: { serverId: server.id },
                query: { id: trackId },
              });
              if (!song) return null;

              let tags = await readTrackTagsCache(server.id, trackId);
              if (!tags) {
                const serverTags = Object.values(song.tags ?? {})
                  .flat()
                  .filter((tag, index, values) => values.indexOf(tag) === index);
                let lastfmTags: string[] = [];

                if (lastfmApiKey) {
                  try {
                    const artist = encodeURIComponent(song.artistName);
                    const title = encodeURIComponent(song.name);
                    const response = await fetch(
                      `https://ws.audioscrobbler.com/2.0/?method=track.gettoptags&api_key=${encodeURIComponent(lastfmApiKey)}&artist=${artist}&track=${title}&format=json&limit=20`,
                      { signal: AbortSignal.timeout(5000) },
                    );
                    if (response.ok) {
                      const data = await response.json() as {
                        toptags?: { tag?: { name?: string }[] };
                      };
                      lastfmTags = (data.toptags?.tag ?? [])
                        .map((tag) => tag.name?.trim())
                        .filter((tag): tag is string => Boolean(tag))
                        .slice(0, 20);
                    }
                  } catch (error) {
                    logger.debug('Last.fm track tag lookup failed', { error, trackId });
                  }
                }

                tags = {
                  lastfm: lastfmTags,
                  server: serverTags,
                } as TrackTags;
                await writeTrackTagsCache(server.id, trackId, tags);
              }

              return {
                artist: song.artistName,
                bpm: song.bpm,
                id: song.id,
                key: song.comment ?? null,
                tags,
                title: song.name,
              };
            }));
            output = JSON.stringify(features.filter((feature) => feature !== null));
          }

          if (call.function.name === 'play_tracks') {
            const trackIds = Array.isArray(args.trackIds)
              ? args.trackIds.filter((value): value is string => typeof value === 'string')
              : [];
            const knownIds = new Set(lastTracks?.map((track) => track.id) ?? []);
            const validIds = trackIds.filter((trackId) => knownIds.has(trackId));
            const validTracks = lastTracks?.filter((track) => validIds.includes(track.id)) ?? [];
            const mode =
              args.mode === 'next' ? Play.NEXT :
              args.mode === 'last' ? Play.LAST :
              args.mode === 'now' ? Play.NOW :
              undefined;
            if (validTracks.length > 0 && mode) {
              openModal({
                title: mode === Play.NOW
                  ? 'Play assistant results?'
                  : mode === Play.NEXT
                    ? 'Play these tracks next?'
                    : 'Add these tracks last?',
                children: (
                  <ConfirmModal
                    labels={{
                      cancel: 'Cancel',
                      confirm: mode === Play.NOW
                        ? 'Play now'
                        : mode === Play.NEXT
                          ? 'Play next'
                          : 'Play last',
                    }}
                    onConfirm={() => {
                      closeAllModals();
                      if (mode === Play.NOW) {
                        setQueue(validTracks, 0, 0);
                      } else {
                        addToQueueByType(validTracks, mode);
                      }
                    }}
                  >
                    <Text>
                      {mode === Play.NOW
                        ? `Replace the queue and play ${validTracks.length} track${validTracks.length === 1 ? '' : 's'}?`
                        : `${validTracks.length} track${validTracks.length === 1 ? '' : 's'} will be added ${mode === Play.NEXT ? 'after the current track' : 'at the end of the queue'}.`}
                    </Text>
                  </ConfirmModal>
                ),
              });
            }
            output = JSON.stringify(validIds);
          }

          chatMessages.push({
            role: 'tool',
            content: output,
            toolCallId: call.id,
            toolName: call.function.name,
          });
        }
      }
      if (!receivedFinalResponse) {
        setSearchResults(lastTracks);
        addMessage({
          role: 'assistant',
          content: searchedTracks
            ? getSearchResultMessage()
            : 'I could not finish this request. Please try a more specific request.',
        });
      }
      setAssistantLoading(false);
    } catch (error) {
      logger.error('Assistant chat failed', { error });
      addMessage({
        role: 'assistant',
        content: error instanceof Error
          ? error.message
          : 'Sorry, I encountered an error while processing your request.',
      });
      setAssistantLoading(false);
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