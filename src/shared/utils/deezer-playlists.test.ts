import { describe, expect, it } from 'vitest';

import {
    parseDeezerPlaylistSearch,
    parseDeezerPlaylistTracks,
} from './deezer-playlists';

describe('Deezer playlist parsing', () => {
    it('keeps only public playlists with valid identifiers', () => {
        expect(
            parseDeezerPlaylistSearch({
                data: [
                    { id: 12, nb_tracks: 42, public: true, title: 'Night drive' },
                    { id: 13, nb_tracks: 7, public: false, title: 'Private' },
                    { id: '14', nb_tracks: 1, public: true, title: 'Invalid ID' },
                ],
            }),
        ).toEqual([{ id: 12, title: 'Night drive', trackCount: 42 }]);
    });

    it('normalizes playlist tracks and keeps alternate title variants', () => {
        expect(
            parseDeezerPlaylistTracks({
                data: [{
                    artist: { name: 'Nicholas Britell' },
                    title: 'Succession (Main Title Theme)',
                    title_short: 'Succession',
                    title_version: '(Main Title Theme)',
                }],
            }, 10),
        ).toEqual([{
                alternateTitles: ['Succession', 'Succession (Main Title Theme)'],
            artist: 'Nicholas Britell',
            title: 'Succession',
        }]);
    });

    it('surfaces Deezer API errors instead of treating them as empty results', () => {
        expect(() => parseDeezerPlaylistSearch({
            error: { message: 'Rate limit exceeded' },
        })).toThrow('Deezer API error: Rate limit exceeded');
    });
});
