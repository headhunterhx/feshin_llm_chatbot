import type {
    AssistantChatOptions,
    AssistantChatResult,
    AssistantStatus,
    AssistantToolDefinition,
    ListenBrainzRecommendation,
    OnlinePlaylistReference,
    OnlinePlaylistSource,
} from '/@/shared/types/assistant';

export class AssistantAPI {
    private static instance: AssistantAPI;

    private constructor() {}

    static getInstance(): AssistantAPI {
        AssistantAPI.instance ??= new AssistantAPI();
        return AssistantAPI.instance;
    }

    async initialize(): Promise<void> {
        const status = await this.getStatus();
        if (status === 'offline' || status === 'error') {
            throw new Error('Ollama is offline');
        }
    }

    async getStatus(): Promise<AssistantStatus> {
        if (!window.api?.assistant) return 'offline';
        return window.api.assistant.getStatus();
    }

    async chat(options: AssistantChatOptions): Promise<AssistantChatResult> {
        if (!window.api?.assistant) throw new Error('Assistant IPC is unavailable');
        return window.api.assistant.chat(options);
    }

    async getTools(): Promise<AssistantToolDefinition[]> {
        if (!window.api?.assistant) return [];
        return window.api.assistant.getTools();
    }

    async getListenBrainzRecommendations(
        username: string,
        limit: number,
    ): Promise<ListenBrainzRecommendation[]> {
        if (!window.api?.assistant) throw new Error('Assistant IPC is unavailable');
        return window.api.assistant.getListenBrainzRecommendations(username, limit);
    }

    async searchOnlinePlaylist(
        query: string,
        source: OnlinePlaylistSource,
    ): Promise<OnlinePlaylistReference | null> {
        if (!window.api?.assistant) throw new Error('Assistant IPC is unavailable');
        return window.api.assistant.searchOnlinePlaylist(query, source);
    }

    async searchSimilarArtists(artist: string): Promise<string[]> {
        if (!window.api?.assistant) throw new Error('Assistant IPC is unavailable');
        return window.api.assistant.searchSimilarArtists(artist);
    }
}
