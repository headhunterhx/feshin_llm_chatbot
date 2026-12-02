import type { AssistantToolDefinition } from '/@/shared/types/assistant';

// Tool definitions for the local music assistant.
// These are JSON schemas that Ollama will use to call into the application.

export const GET_LIBRARY_OVERVIEW_TOOL: AssistantToolDefinition = {
    description: 'Get an overview of the library including genres, decades, top artists, and total track count.',
    name: 'get_library_overview',
    parameters: {
        // No parameters required for this tool
        type: 'object',
        properties: {},
        required: [],
    },
    type: 'function',
};

export const SEARCH_TRACKS_TOOL: AssistantToolDefinition = {
    description: 'Search tracks in the library with various filters including genres, year range, BPM range, artists, and play counts.',
    name: 'search_tracks',
    parameters: {
        type: 'object',
        properties: {
            genres: {
                type: 'array',
                items: { type: 'string' },
                description: 'Filter tracks by genres',
            },
            yearRange: {
                type: 'array',
                items: { type: 'number' },
                minItems: 2,
                maxItems: 2,
                description: 'Filter tracks by year range [start, end]',
            },
            bpmRange: {
                type: 'array',
                items: { type: 'number' },
                minItems: 2,
                maxItems: 2,
                description: 'Filter tracks by BPM range [min, max]',
            },
            tags: {
                type: 'array',
                items: { type: 'string' },
                description: 'Filter tracks by server or Last.fm tag names',
            },
            artists: {
                type: 'array',
                items: { type: 'string' },
                description: 'Filter tracks by artist names',
            },
            starredOnly: {
                type: 'boolean',
                description: 'Filter only starred tracks',
            },
            minPlays: {
                type: 'number',
                description: 'Filter tracks with minimum number of plays',
            },
            maxPlays: {
                type: 'number',
                description: 'Filter tracks with maximum number of plays',
            },
            limit: {
                type: 'number',
                description: 'Maximum number of tracks to return. Use 50 for playlists unless the user asks for fewer (default 50).',
            },
        },
        required: [],
    },
    type: 'function',
};

export const GET_TRACK_FEATURES_TOOL: AssistantToolDefinition = {
    description: 'Get server metadata and cached Last.fm tags for track IDs from the library.',
    name: 'get_track_features',
    parameters: {
        type: 'object',
        properties: {
            trackIds: {
                type: 'array',
                items: { type: 'string' },
                description: 'Track IDs returned by search_tracks',
            },
        },
        required: ['trackIds'],
    },
    type: 'function',
};

export const PLAY_TRACKS_TOOL: AssistantToolDefinition = {
    description: 'Propose adding validated library track IDs to the queue. The user must confirm the action.',
    name: 'play_tracks',
    parameters: {
        type: 'object',
        properties: {
            trackIds: {
                type: 'array',
                items: { type: 'string' },
                description: 'Track IDs returned by search_tracks',
            },
            mode: {
                enum: ['now', 'next', 'last'],
                type: 'string',
                description: 'Where to place the tracks',
            },
        },
        required: ['trackIds', 'mode'],
    },
    type: 'function',
};

export const ALL_TOOLS = [
    GET_LIBRARY_OVERVIEW_TOOL,
    SEARCH_TRACKS_TOOL,
    GET_TRACK_FEATURES_TOOL,
    PLAY_TRACKS_TOOL,
] as const;