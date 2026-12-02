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
});
