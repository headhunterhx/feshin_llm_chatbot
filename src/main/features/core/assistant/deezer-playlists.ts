import type { OnlinePlaylistReference } from '/@/shared/types/assistant';
import {
    parseDeezerPlaylistSearch,
    parseDeezerPlaylistTracks,
} from '/@/shared/utils/deezer-playlists';

const API_ROOT = 'https://api.deezer.com';
const MAX_REFERENCE_TRACKS = 100;

const fetchJson = async (url: string): Promise<unknown> => {
    const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
        throw new Error(`Deezer returned HTTP ${response.status}`);
    }

    return response.json();
};

export const fetchOnlinePlaylistReference = async (
    searchTerm: string,
): Promise<OnlinePlaylistReference | null> => {
    const searchParams = new URLSearchParams({
        limit: '5',
        q: searchTerm,
    });
    const playlists = parseDeezerPlaylistSearch(
        await fetchJson(`${API_ROOT}/search/playlist?${searchParams.toString()}`),
    );
    const playlist = playlists.find(({ trackCount }) => trackCount > 0);
    if (!playlist) return null;

    const tracks = parseDeezerPlaylistTracks(
        await fetchJson(
            `${API_ROOT}/playlist/${playlist.id}/tracks?limit=${MAX_REFERENCE_TRACKS}`,
        ),
        MAX_REFERENCE_TRACKS,
    );

    return {
        source: 'deezer',
        title: playlist.title,
        trackCount: playlist.trackCount,
        tracks,
        url: `https://www.deezer.com/playlist/${playlist.id}`,
    };
};
