import type { Song } from '/@/shared/types/domain-types';

import { describe, expect, it } from 'vitest';

import type { TrackTags } from './track-tags';

import { filterTracksByTags } from './track-tags';

describe('TrackTags', () => {
    it('uses separate server and Last.fm tag lists', () => {
        const tags: TrackTags = {
            lastfm: ['mellow', 'evening'],
            server: ['Ambient'],
        };

        expect(tags.server).toContain('Ambient');
        expect(tags.lastfm).toContain('mellow');
    });

    it('keeps candidates when the library has no tag metadata', async () => {
        const tracks = [{ id: 'one', tags: {} } as Song];

        await expect(filterTracksByTags('server', tracks, ['chill'])).resolves.toEqual({
            metadataAvailable: false,
            tracks,
        });
    });
});
