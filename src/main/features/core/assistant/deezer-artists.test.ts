import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchSimilarArtistNames } from './deezer-artists';

describe('Deezer similar artists', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('resolves the seed artist and returns related artist names', async () => {
        const fetchMock = vi.fn()
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    data: [
                        { id: 399, name: 'Radiohead' },
                        { id: 193331, name: 'The Smashing Pumpkins' },
                    ],
                }),
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    data: [
                        { id: 664, name: 'Jeff Buckley' },
                        { id: 743, name: 'Blur' },
                        { id: 399, name: 'Radiohead' },
                    ],
                }),
            });
        vi.stubGlobal('fetch', fetchMock);

        await expect(fetchSimilarArtistNames('Radiohead')).resolves.toEqual([
            'Jeff Buckley',
            'Blur',
        ]);
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock.mock.calls[0][0]).toContain('/search/artist?');
        expect(fetchMock.mock.calls[1][0]).toBe(
            'https://api.deezer.com/artist/399/related?limit=10',
        );
    });
});
