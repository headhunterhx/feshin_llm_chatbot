import type { Song } from '/@/shared/types/domain-types';

import { describe, expect, it } from 'vitest';

import { filterTracksByBpm } from './bpm-filter';

const track = (id: string, bpm: null | number) => ({ bpm, id }) as Song;

describe('filterTracksByBpm', () => {
    it('keeps tracks inside an inclusive range', () => {
        const tracks = [
            track('slow', 70),
            track('mid', 95),
            track('fast', 120),
            track('unknown', null),
        ];

        expect(filterTracksByBpm(tracks, [90, 100]).map(({ id }) => id)).toEqual(['mid']);
    });

    it('normalizes reversed ranges to the lower and upper bounds', () => {
        const tracks = [track('one', 80), track('two', 90)];

        expect(filterTracksByBpm(tracks, [100, 80]).map(({ id }) => id)).toEqual([]);
    });

    it('keeps tracks when the library has no BPM metadata', () => {
        const tracks = [track('one', null), track('two', null)];

        expect(filterTracksByBpm(tracks, [70, 100])).toEqual(tracks);
    });

    it('falls back to unknown BPM tracks when none of the known BPMs match', () => {
        const tracks = [track('fast', 120), track('unknown', null)];

        expect(filterTracksByBpm(tracks, [70, 100]).map(({ id }) => id)).toEqual(['unknown']);
    });
});
