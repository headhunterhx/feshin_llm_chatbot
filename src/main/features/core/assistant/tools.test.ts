import { describe, expect, it } from 'vitest';

import { ALL_TOOLS } from './tools';

describe('Assistant tool definitions', () => {
    it('defines the phase 1 library tools', () => {
        expect(ALL_TOOLS.map((tool) => tool.name)).toEqual([
            'get_library_overview',
            'search_tracks',
            'get_track_features',
            'play_tracks',
        ]);
    });

    it('defines bounded search parameters', () => {
        const search = ALL_TOOLS.find((tool) => tool.name === 'search_tracks');
        expect(search?.parameters).toHaveProperty('properties.limit');
    });
});