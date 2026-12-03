import type {
    OnlinePlaylistReference,
    OnlinePlaylistTrack,
} from '/@/shared/types/assistant';

export interface ListenBrainzPlaylistSearchResult {
    id: string;
    title: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

const getText = (value: unknown): string | undefined =>
    typeof value === 'string' && value.trim() ? value.trim().slice(0, 300) : undefined;

const getPlaylistId = (value: string): string | undefined =>
    value.match(/\/playlist\/([\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12})\/?$/i)?.[1];

const getRecordingMbid = (value: unknown): string | undefined => {
    const identifiers = Array.isArray(value) ? value : [value];
    for (const identifier of identifiers) {
        if (typeof identifier !== 'string') continue;
        const recordingMbid = identifier.match(
            /\/recording\/([\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12})\/?$/i,
        )?.[1];
        if (recordingMbid) return recordingMbid;
    }

    return undefined;
};

const getTrackArtist = (track: Record<string, unknown>): string | undefined => {
    const creator = getText(track.creator);
    if (creator) return creator;

    if (!isRecord(track.extension)) return undefined;
    const musicBrainzTrack = track.extension['https://musicbrainz.org/doc/jspf#track'];
    if (!isRecord(musicBrainzTrack) || !isRecord(musicBrainzTrack.additional_metadata)) {
        return undefined;
    }

    const artists = musicBrainzTrack.additional_metadata.artists;
    if (!Array.isArray(artists)) return undefined;

    return artists
        .flatMap((artist) => {
            if (!isRecord(artist)) return [];
            const name = getText(artist.artist_credit_name);
            if (!name) return [];
            const joinPhrase = typeof artist.join_phrase === 'string' ? artist.join_phrase : '';
            return [`${name}${joinPhrase}`];
        })
        .join('')
        .trim() || undefined;
};

const parseTracks = (value: unknown, limit: number): OnlinePlaylistTrack[] => {
    if (!Array.isArray(value)) return [];

    return value.flatMap((entry) => {
        if (!isRecord(entry)) return [];
        const title = getText(entry.title);
        const artist = getTrackArtist(entry);
        if (!title || !artist) return [];

        const recordingMbid = getRecordingMbid(entry.identifier);
        return [{
            alternateTitles: [title],
            artist,
            ...(recordingMbid ? { recordingMbid } : {}),
            title,
        }];
    }).slice(0, limit);
};

export const parseListenBrainzPlaylistSearch = (
    response: unknown,
): ListenBrainzPlaylistSearchResult[] => {
    if (!isRecord(response) || !Array.isArray(response.playlists)) return [];

    return response.playlists.flatMap((entry) => {
        if (!isRecord(entry) || !isRecord(entry.playlist)) return [];
        const identifier = getText(entry.playlist.identifier);
        const title = getText(entry.playlist.title);
        const id = identifier ? getPlaylistId(identifier) : undefined;
        if (!id || !title) return [];

        return [{ id, title }];
    });
};

export const parseListenBrainzPlaylist = (
    response: unknown,
    limit: number,
): Omit<OnlinePlaylistReference, 'source'> | null => {
    if (!isRecord(response) || !isRecord(response.playlist)) return null;
    const playlist = response.playlist;
    const identifier = getText(playlist.identifier);
    const title = getText(playlist.title);
    const id = identifier ? getPlaylistId(identifier) : undefined;
    if (!id || !title) return null;

    const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.min(100, Math.floor(limit))) : 0;
    const tracks = parseTracks(playlist.track, safeLimit);
    return {
        title,
        trackCount: tracks.length,
        tracks,
        url: `https://listenbrainz.org/playlist/${id}`,
    };
};
