import type { OnlinePlaylistReference } from '/@/shared/types/assistant';
import {
    parseListenBrainzPlaylist,
    parseListenBrainzPlaylistSearch,
} from '/@/shared/utils/listenbrainz-playlists';

import { listenBrainzFetch } from './listenbrainz';

const API_ROOT = 'https://api.listenbrainz.org/1';
const MAX_PLAYLIST_CANDIDATES = 3;
const MAX_PLAYLIST_TRACKS = 100;

const fetchJson = async (url: string): Promise<unknown> => {
    const response = await listenBrainzFetch(url);
    if (!response.ok) {
        throw new Error(`ListenBrainz playlist request failed with HTTP ${response.status}`);
    }

    return response.json();
};

export const fetchListenBrainzPlaylistReference = async (
    searchTerm: string,
): Promise<OnlinePlaylistReference | null> => {
    if (searchTerm.trim().length < 3) return null;

    const searchParams = new URLSearchParams({ query: searchTerm });
    const candidates = parseListenBrainzPlaylistSearch(
        await fetchJson(`${API_ROOT}/playlist/search?${searchParams.toString()}`),
    ).slice(0, MAX_PLAYLIST_CANDIDATES);

    for (const candidate of candidates) {
        const response = await listenBrainzFetch(
            `${API_ROOT}/playlist/${encodeURIComponent(candidate.id)}`,
        );
        if (response.status === 404) continue;
        if (!response.ok) {
            throw new Error(`ListenBrainz playlist request failed with HTTP ${response.status}`);
        }

        const playlist = parseListenBrainzPlaylist(await response.json(), MAX_PLAYLIST_TRACKS);
        if (playlist?.tracks.length) {
            return { ...playlist, source: 'listenbrainz' };
        }
    }

    return null;
};
