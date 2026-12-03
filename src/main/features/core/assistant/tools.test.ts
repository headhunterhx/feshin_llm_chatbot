import { describe, expect, it } from 'vitest';

import { ALL_TOOLS } from './tools';

describe('Assistant tool definitions', () => {
    it('defines the phase 1 library tools', () => {
        expect(ALL_TOOLS.map((tool) => tool.name)).toEqual([
            'get_library_overview',
            'search_tracks',
            'search_online_playlist',
            'search_similar_artists',
            'get_recommendations',
            'get_track_features',
            'play_tracks',
        ]);
    });

    it('defines bounded search parameters', () => {
        const search = ALL_TOOLS.find((tool) => tool.name === 'search_tracks');
        expect(search?.parameters).toHaveProperty('properties.limit');
        expect(search?.parameters).toHaveProperty('properties.searchTerm');

        const onlinePlaylist = ALL_TOOLS.find((tool) => tool.name === 'search_online_playlist');
        expect(onlinePlaylist?.parameters).toHaveProperty('properties.searchTerm');

        const similarArtists = ALL_TOOLS.find((tool) => tool.name === 'search_similar_artists');
        expect(similarArtists?.parameters).toHaveProperty('properties.artist');

        const recommendations = ALL_TOOLS.find((tool) => tool.name === 'get_recommendations');
        expect(recommendations?.parameters).toHaveProperty('properties.limit');
    });
});