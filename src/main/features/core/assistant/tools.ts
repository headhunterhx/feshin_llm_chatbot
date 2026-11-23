import type {
    AssistantToolDefinition,
    LibraryOverview,
    SearchTracksParams,
    Track,
} from '/@/shared/types/domain-types';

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
                description: 'Maximum number of tracks to return (default 50)',
            },
        },
        required: [],
    },
};

export const ALL_TOOLS = [
    GET_LIBRARY_OVERVIEW_TOOL,
    SEARCH_TRACKS_TOOL,
] as const;

export type GetLibraryOverviewResult = LibraryOverview;
export type SearchTracksResult = Track[];