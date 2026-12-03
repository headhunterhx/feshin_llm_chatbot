import { describe, expect, it } from 'vitest';

import {
  getDirectArtistRequest,
  getPlaylistReferenceSearchTerm,
  isStyleBasedMusicRequest,
} from './query-parser';

describe('style-based music requests', () => {
  it.each([
    'play me some sad songs',
    'play happy music',
    'find slow songs',
    'put on some workout songs',
    'give me something uplifting to play',
    'play something wistful',
    'find music for a rainy day',
    'play a playlist for my road trip',
    'play some classical songs',
    'put on jazzy music',
    'play hiphop songs',
    'find R&B tracks',
    'play bluegrass music',
  ])('recognizes "%s" as a style request', (prompt) => {
    expect(isStyleBasedMusicRequest(prompt)).toBe(true);
  });

  it('keeps the mood keyword in the playlist search term', () => {
    expect(getPlaylistReferenceSearchTerm('play me some sad songs')).toBe('sad');
    expect(getPlaylistReferenceSearchTerm('put on some workout songs')).toBe('workout');
    expect(getPlaylistReferenceSearchTerm('play a playlist for my road trip')).toBe('road trip');
  });

  it('does not interpret a mood keyword as an artist', () => {
    expect(getDirectArtistRequest('play me some sad songs')).toBeUndefined();
    expect(getDirectArtistRequest('play Radiohead songs')).toBe('Radiohead');
  });
});
