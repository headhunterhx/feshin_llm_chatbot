import { describe, expect, it } from 'vitest';

import type { TrackTags } from './track-tags';

describe('TrackTags', () => {
    it('uses separate server and Last.fm tag lists', () => {
        const tags: TrackTags = {
            lastfm: ['mellow', 'evening'],
            server: ['Ambient'],
        };

        expect(tags.server).toContain('Ambient');
        expect(tags.lastfm).toContain('mellow');
    });
});
