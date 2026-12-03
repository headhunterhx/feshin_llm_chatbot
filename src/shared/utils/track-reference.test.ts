import { describe, expect, it } from 'vitest';

import { matchesTrackReference } from './track-reference';

describe('track reference matching', () => {
    it('matches exact artist and title, including alternate title variants', () => {
        expect(
            matchesTrackReference(
                { artistName: 'Nicholas Britell', name: 'Succession (Main Title Theme)' },
                {
                    alternateTitles: ['Succession - Main Title Theme'],
                    artist: 'Nicholas Britell',
                    title: 'Succession',
                },
            ),
        ).toBe(true);
    });

    it('does not match a title from a different artist', () => {
        expect(
            matchesTrackReference(
                { artistName: 'Different Artist', name: 'Succession' },
                { artist: 'Nicholas Britell', title: 'Succession' },
            ),
        ).toBe(false);
    });

    it('matches a recording MBID even when title and artist metadata differ', () => {
        expect(
            matchesTrackReference(
                {
                    artistName: 'Different Artist',
                    mbzRecordingId: 'e97f805a-ab48-4c52-855e-07049142113d',
                    name: 'Different Title',
                },
                {
                    artist: 'Nicholas Britell',
                    recordingMbid: 'E97F805A-AB48-4C52-855E-07049142113D',
                    title: 'Succession',
                },
            ),
        ).toBe(true);
    });
});
