import { describe, expect, it } from 'vitest';

import { Play } from '/@/shared/types/types';

const parseQueueMode = (mode: unknown): Play | undefined => {
    if (mode === 'next') return Play.NEXT;
    if (mode === 'last') return Play.LAST;
    if (mode === 'now') return Play.NOW;
    return undefined;
};

describe('assistant queue modes', () => {
    it('maps supported model values to player modes', () => {
        expect(parseQueueMode('next')).toBe(Play.NEXT);
        expect(parseQueueMode('last')).toBe(Play.LAST);
        expect(parseQueueMode('now')).toBe(Play.NOW);
    });

    it('rejects unsupported modes', () => {
        expect(parseQueueMode('shuffle')).toBeUndefined();
    });
});
