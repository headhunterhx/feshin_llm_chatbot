import { get, set } from 'idb-keyval';

export type TrackTags = {
    lastfm: string[];
    server: string[];
};

type TagCacheEntry = {
    expiresAt: number;
    tags: TrackTags;
};

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const cacheKey = (serverId: string, trackId: string) =>
    `assistant-track-tags:${serverId}:${trackId}`;

export const readTrackTagsCache = async (
    serverId: string,
    trackId: string,
): Promise<TrackTags | undefined> => {
    try {
        const entry = await get<TagCacheEntry>(cacheKey(serverId, trackId));
        if (!entry || entry.expiresAt <= Date.now()) return undefined;
        return entry.tags;
    } catch {
        return undefined;
    }
};

export const writeTrackTagsCache = async (
    serverId: string,
    trackId: string,
    tags: TrackTags,
): Promise<void> => {
    try {
        await set<TagCacheEntry>(cacheKey(serverId, trackId), {
            expiresAt: Date.now() + CACHE_TTL_MS,
            tags,
        });
    } catch {
        return;
    }
};

export const filterTracksByTags = async (
    serverId: string,
    tracks: import('/@/shared/types/domain-types').Song[],
    requestedTags: string[],
): Promise<{
    metadataAvailable: boolean;
    tracks: import('/@/shared/types/domain-types').Song[];
}> => {
    if (requestedTags.length === 0) {
        return { metadataAvailable: true, tracks };
    }

    const normalized = requestedTags.map((tag) => tag.toLowerCase());

    const tagResults = await Promise.all(
        tracks.map(async (track) => {
            const serverTags = Object.values(track.tags ?? {})
                .flat()
                .map((tag) => tag.toLowerCase());
            const cached = await readTrackTagsCache(serverId, track.id);
            const lastfmTags = (cached?.lastfm ?? []).map((tag) => tag.toLowerCase());
            const allTags = [...serverTags, ...lastfmTags];

            return {
                hasMetadata: allTags.length > 0,
                matches: normalized.some((tag) => allTags.includes(tag)),
            };
        }),
    );

    const metadataAvailable = tagResults.some(({ hasMetadata }) => hasMetadata);

    return {
        metadataAvailable,
        tracks: metadataAvailable
            ? tracks.filter((_track, index) => tagResults[index].matches)
            : tracks,
    };
};
