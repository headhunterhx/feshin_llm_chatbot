import { describe, expect, it } from 'vitest';

import {
    parseListenBrainzPlaylist,
    parseListenBrainzPlaylistSearch,
} from './listenbrainz-playlists';

const playlistId = 'b08fd41f-ab23-478e-959f-2aa2837d316a';
const recordingMbid = 'e55921d9-a876-4252-b84e-4d9bf90af986';

describe('ListenBrainz playlist parsing', () => {
    it('parses only search results with valid playlist identifiers and titles', () => {
        expect(
            parseListenBrainzPlaylistSearch({
                playlists: [
                    {
                        playlist: {
                            identifier: `https://listenbrainz.org/playlist/${playlistId}`,
                            title: 'Night drive',
                        },
                    },
                    { playlist: { identifier: 'invalid', title: 'Broken' } },
                ],
            }),
        ).toEqual([{ id: playlistId, title: 'Night drive' }]);
    });

    it('parses playlist tracks and their recording MBIDs', () => {
        expect(
            parseListenBrainzPlaylist({
                playlist: {
                    identifier: `https://listenbrainz.org/playlist/${playlistId}`,
                    title: 'Night drive',
                    track: [{
                        creator: 'Portishead',
                        identifier: [`https://musicbrainz.org/recording/${recordingMbid}`],
                        title: 'Roads',
                    }],
                },
            }, 50),
        ).toEqual({
            title: 'Night drive',
            trackCount: 1,
            tracks: [{
                alternateTitles: ['Roads'],
                artist: 'Portishead',
                recordingMbid,
                title: 'Roads',
            }],
            url: `https://listenbrainz.org/playlist/${playlistId}`,
        });
    });

    it('uses MusicBrainz artist credits when a track has no creator', () => {
        const playlist = parseListenBrainzPlaylist({
            playlist: {
                identifier: `https://listenbrainz.org/playlist/${playlistId}`,
                title: 'Night drive',
                track: [{
                    extension: {
                        'https://musicbrainz.org/doc/jspf#track': {
                            additional_metadata: {
                                artists: [
                                    { artist_credit_name: 'Artist One', join_phrase: ' & ' },
                                    { artist_credit_name: 'Artist Two', join_phrase: '' },
                                ],
                            },
                        },
                    },
                    title: 'Track',
                }],
            },
        }, 50);

        expect(playlist?.tracks[0].artist).toBe('Artist One & Artist Two');
    });
});
