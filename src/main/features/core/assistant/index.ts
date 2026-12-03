import { ipcMain } from 'electron';

import log from '/@/main/logger';
import type {
    AssistantChatOptions,
    AssistantChatResult,
    AssistantSettings,
} from '/@/shared/types/assistant';

import {
    OllamaProvider,
    readAssistantSettings,
    writeAssistantSettings,
} from './ollama-provider';
import { fetchOnlinePlaylistReference } from './deezer-playlists';
import { fetchSimilarArtistNames } from './deezer-artists';
import { fetchListenBrainzRecommendations } from './listenbrainz';
import { fetchListenBrainzPlaylistReference } from './listenbrainz-playlists';

import { ALL_TOOLS } from './tools';
import './tools';

const provider = new OllamaProvider();

const validateSettings = (value: unknown): Partial<AssistantSettings> => {
    const result: Partial<AssistantSettings> = {};
    const input = (value ?? {}) as Record<string, unknown>;

    if (typeof input.enabled === 'boolean') {
        result.enabled = input.enabled;
    }

    if (typeof input.ollamaUrl === 'string' && input.ollamaUrl.trim() !== '') {
        result.ollamaUrl = input.ollamaUrl.trim();
    }

    if (typeof input.model === 'string' && input.model.trim() !== '') {
        result.model = input.model.trim();
    }

    if (typeof input.keepAlive === 'string' && input.keepAlive.trim() !== '') {
        result.keepAlive = input.keepAlive.trim();
    }

    return result;
};

ipcMain.handle('assistant-status', async () => {
    try {
        return await provider.getStatus();
    } catch (error) {
        log.error('assistant-status handler failed', { error: String(error) });
        return 'error' as const;
    }
});

ipcMain.handle('assistant-chat', async (_event, data: AssistantChatOptions) => {
    if (!Array.isArray(data?.messages) || data.messages.length === 0) {
        throw new Error('assistant-chat requires at least one message');
    }

    try {
        return await provider.chat(data);
    } catch (error) {
        log.error('assistant-chat failed', { error: String(error) });
        throw new Error(error instanceof Error ? error.message : String(error));
    }
});

ipcMain.handle('assistant-settings-get', () => {
    return readAssistantSettings();
});

ipcMain.handle('assistant-settings-set', (_event, data: unknown): AssistantSettings => {
    const updates = validateSettings(data);

    if (Object.keys(updates).length === 0) {
        return readAssistantSettings();
    }

    writeAssistantSettings(updates);
    log.info('Assistant settings updated', { keys: Object.keys(updates) });
    return readAssistantSettings();
});

ipcMain.handle('assistant-tools-get', () => {
    return ALL_TOOLS;
});

ipcMain.handle(
    'assistant-listenbrainz-recommendations',
    async (_event, username: unknown, limit: unknown) => {
        if (typeof username !== 'string' || !username.trim()) {
            throw new Error('A ListenBrainz username is required');
        }

        const count =
            typeof limit === 'number' && Number.isFinite(limit)
                ? Math.max(1, Math.min(50, Math.floor(limit)))
                : 50;

        return fetchListenBrainzRecommendations(username.trim(), count);
    },
);

ipcMain.handle(
    'assistant-online-playlist-search',
    async (_event, query: unknown, source: unknown) => {
        if (typeof query !== 'string' || !query.trim() || query.trim().length > 160) {
            throw new Error('A playlist search query between 1 and 160 characters is required');
        }

        if (source !== 'deezer' && source !== 'listenbrainz') {
            throw new Error('An enabled playlist source is required');
        }

        try {
            return source === 'deezer'
                ? await fetchOnlinePlaylistReference(query.trim())
                : await fetchListenBrainzPlaylistReference(query.trim());
        } catch (error) {
            log.warn('Online playlist lookup failed', { error: String(error), source });
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    },
);

ipcMain.handle(
    'assistant-similar-artist-search',
    async (_event, artist: unknown) => {
        if (typeof artist !== 'string' || !artist.trim() || artist.trim().length > 100) {
            throw new Error('A similar-artist search requires an artist name up to 100 characters');
        }

        try {
            return await fetchSimilarArtistNames(artist.trim());
        } catch (error) {
            log.warn('Similar artist lookup failed', { error: String(error) });
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    },
);
