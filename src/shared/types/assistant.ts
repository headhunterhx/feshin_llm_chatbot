// Shared types for the local music assistant (Ollama provider).
// Process-agnostic: no imports from main/preload/renderer.

export type AssistantStatus = 'error' | 'offline' | 'online';

export interface AssistantSettings {
    enabled: boolean;
    model: string;
    ollamaUrl: string;
    // Ollama keep_alive, e.g. "5m" or "0" (unload immediately).
    keepAlive: string;
}

export interface ListenBrainzRecommendation {
    artist: string;
    recordingMbid: string;
    score: number;
    title: string;
}

export interface OnlinePlaylistTrack {
    alternateTitles: string[];
    artist: string;
    recordingMbid?: string;
    title: string;
}

export type OnlinePlaylistSource = 'deezer' | 'listenbrainz';

export interface OnlinePlaylistReference {
    source: OnlinePlaylistSource;
    title: string;
    trackCount: number;
    tracks: OnlinePlaylistTrack[];
    url: string;
}

export interface AssistantToolCall {
    id: string;
    function: {
        name: string;
        arguments: Record<string, unknown>;
    };
}

export interface AssistantChatMessage {
    role: 'assistant' | 'system' | 'tool' | 'user';
    content: string;
    toolCalls?: AssistantToolCall[];
    // Present on role "tool" messages: which call they answer.
    toolCallId?: string;
    toolName?: string;
}

export interface AssistantToolDefinition {
    description: string;
    name: string;
    // JSON Schema for the tool arguments.
    parameters: Record<string, unknown>;
    type: 'function';
}

export interface ToolResult {
    tool_call_id: string;
    output: string;
}

export interface AssistantChatOptions {
    messages: AssistantChatMessage[];
    timeoutMs?: number;
    tools?: AssistantToolDefinition[];
}

export interface AssistantChatResult {
    message: AssistantChatMessage;
    model: string;
    usage?: {
        completionTokens: number;
        promptTokens: number;
    };
}


// Provider boundary: main process implements, renderer consumes via IPC.
export interface AssistantProvider {
    getStatus(): Promise<AssistantStatus>;
    chat(options: AssistantChatOptions): Promise<AssistantChatResult>;
}
