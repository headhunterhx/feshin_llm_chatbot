import { describe, it, expect, vi } from 'vitest';
import { tools } from './tools';

describe('Assistant Tools', () => {
    it('should have get_library_overview function', () => {
        expect(tools).toHaveProperty('get_library_overview');
        expect(typeof tools.get_library_overview).toBe('function');
    });

    it('should have search_tracks function', () => {
        expect(tools).toHaveProperty('search_tracks');
        expect(typeof tools.search_tracks).toBe('function');
    });

    // These are just smoke tests - actual implementation would be more complex
    it('should execute get_library_overview without error', async () => {
        const result = await tools.get_library_overview();
        expect(result).toHaveProperty('genres');
        expect(result).toHaveProperty('decades');
        expect(result).toHaveProperty('artistCount');
        expect(result).toHaveProperty('trackCount');
    });

    it('should execute search_tracks without error', async () => {
        const result = await tools.search_tracks({});
        expect(result).toHaveProperty('tracks');
    });
});