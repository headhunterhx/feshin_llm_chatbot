import { ipcRenderer } from 'electron';

import type {
    AssistantChatOptions,
    AssistantChatResult,
    AssistantSettings,
    AssistantStatus,
    AssistantToolDefinition,
    ListenBrainzRecommendation,
    OnlinePlaylistReference,
    OnlinePlaylistSource,
} from '/@/shared/types/assistant';

const getStatus = (): Promise<AssistantStatus> => {
    return ipcRenderer.invoke('assistant-status');
};

const chat = (options: AssistantChatOptions): Promise<AssistantChatResult> => {
    return ipcRenderer.invoke('assistant-chat', options);
};

const getSettings = (): Promise<AssistantSettings> => {
    return ipcRenderer.invoke('assistant-settings-get');
};

const setSettings = (
    settings: Partial<AssistantSettings>,
): Promise<AssistantSettings> => {
    return ipcRenderer.invoke('assistant-settings-set', settings);
};

const getTools = (): Promise<AssistantToolDefinition[]> => {
    return ipcRenderer.invoke('assistant-tools-get');
};

const getListenBrainzRecommendations = (
    username: string,
    limit: number,
): Promise<ListenBrainzRecommendation[]> => {
    return ipcRenderer.invoke('assistant-listenbrainz-recommendations', username, limit);
};

const searchOnlinePlaylist = (
    query: string,
    source: OnlinePlaylistSource,
): Promise<OnlinePlaylistReference | null> => {
    return ipcRenderer.invoke('assistant-online-playlist-search', query, source);
};

const searchSimilarArtists = (artist: string): Promise<string[]> => {
    return ipcRenderer.invoke('assistant-similar-artist-search', artist);
};

export const assistant = {
    chat,
    getListenBrainzRecommendations,
    getSettings,
    getStatus,
    getTools,
    searchOnlinePlaylist,
    searchSimilarArtists,
    setSettings,
};

export type Assistant = typeof assistant;
