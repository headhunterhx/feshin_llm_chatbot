import type { OnlinePlaylistTrack } from '/@/shared/types/assistant';

export interface DeezerPlaylistSearchResult {
    id: number;
    title: string;
    trackCount: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

const getApiError = (value: Record<string, unknown>): string | undefined => {
    if (!isRecord(value.error)) return undefined;
    const message = value.error.message;
    return typeof message === 'string' ? message.slice(0, 200) : 'Unknown Deezer API error';
};

const getText = (value: unknown): string | undefined =>
    typeof value === 'string' && value.trim() ? value.trim().slice(0, 300) : undefined;

const assertApiResponse = (value: unknown): Record<string, unknown> => {
    if (!isRecord(value)) throw new Error('Deezer returned an invalid response');
    const error = getApiError(value);
    if (error) throw new Error(`Deezer API error: ${error}`);
    return value;
};

export const parseDeezerPlaylistSearch = (response: unknown): DeezerPlaylistSearchResult[] => {
    const data = assertApiResponse(response).data;
    if (!Array.isArray(data)) throw new Error('Deezer playlist search returned no result list');

    return data.flatMap((entry) => {
        if (!isRecord(entry) || entry.public !== true) return [];
        if (typeof entry.id !== 'number' || !Number.isSafeInteger(entry.id) || entry.id <= 0) {
            return [];
        }

        const title = getText(entry.title);
        if (!title) return [];

        return [{
            id: entry.id,
            title,
            trackCount:
                typeof entry.nb_tracks === 'number' && Number.isFinite(entry.nb_tracks)
                    ? Math.max(0, Math.floor(entry.nb_tracks))
                    : 0,
        }];
    });
};

export const parseDeezerPlaylistTracks = (
    response: unknown,
    limit: number,
): OnlinePlaylistTrack[] => {
    const data = assertApiResponse(response).data;
    if (!Array.isArray(data)) throw new Error('Deezer playlist returned no track list');
    const safeLimit = Number.isFinite(limit)
        ? Math.max(0, Math.min(100, Math.floor(limit)))
        : 0;

    return data.flatMap((entry) => {
        if (!isRecord(entry) || !isRecord(entry.artist)) return [];

        const title = getText(entry.title_short) ?? getText(entry.title);
        const artist = getText(entry.artist.name);
        if (!title || !artist) return [];

        const alternateTitles = new Set<string>([title]);
        const fullTitle = getText(entry.title);
        const version = getText(entry.title_version);
        if (fullTitle) alternateTitles.add(fullTitle);
        if (version) alternateTitles.add(`${title} ${version}`);

        return [{
            alternateTitles: [...alternateTitles],
            artist,
            title,
        }];
    }).slice(0, safeLimit);
};
