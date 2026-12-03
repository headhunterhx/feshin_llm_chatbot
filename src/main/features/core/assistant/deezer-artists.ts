type DeezerArtist = {
    id: number;
    name: string;
};

const API_ROOT = 'https://api.deezer.com';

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

const parseArtists = (payload: unknown): DeezerArtist[] => {
    if (typeof payload !== 'object' || payload === null) {
        throw new Error('Deezer returned an invalid artist response');
    }
    if ('error' in payload) {
        throw new Error('Deezer returned an artist lookup error');
    }
    if (!('data' in payload) || !Array.isArray(payload.data)) {
        throw new Error('Deezer returned an invalid artist response');
    }

    return payload.data.flatMap((artist) => {
        if (
            typeof artist !== 'object' ||
            artist === null ||
            !('id' in artist) ||
            !('name' in artist) ||
            typeof artist.id !== 'number' ||
            typeof artist.name !== 'string'
        ) {
            return [];
        }

        const name = artist.name.trim();
        return name ? [{ id: artist.id, name }] : [];
    });
};

export const fetchSimilarArtistNames = async (seedArtist: string): Promise<string[]> => {
    const searchParams = new URLSearchParams({
        limit: '5',
        q: seedArtist,
    });
    const matches = parseArtists(
        await fetchJson(`${API_ROOT}/search/artist?${searchParams.toString()}`),
    );
    const artist = matches.find(
        ({ name }) => name.toLowerCase() === seedArtist.toLowerCase(),
    );
    if (!artist) return [];

    const related = parseArtists(
        await fetchJson(`${API_ROOT}/artist/${artist.id}/related?limit=10`),
    );
    const seedName = artist.name.toLowerCase();
    return [...new Set(
        related
            .filter(({ name }) => name.toLowerCase() !== seedName)
            .map(({ name }) => name),
    )];
};
