import { describe, expect, it } from 'vitest';

import {
  getBpmRangeForMusicRequest,
  getDirectArtistRequest,
  getGenreCandidatesForMusicRequest,
  getMoodTagCandidates,
  getPlaylistReferenceSearchTerm,
  getSimilarArtistSeed,
  isPersonalizedRecommendationRequest,
  isStyleBasedMusicRequest,
} from './query-parser';

describe('style-based music requests', () => {
  it.each([
    'play me some sad songs',
    'play happy music',
    'find slow songs',
    'play fast songs',
    'put on some workout songs',
    'give me something uplifting to play',
    'play something wistful',
    'find music for a rainy day',
    'play a playlist for my road trip',
    'recommend some coffee shop music',
    'give me some recommendations for rainy day music',
    'suggest songs for late night',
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
    expect(getPlaylistReferenceSearchTerm('give me some sad songs recommendations')).toBe('sad');
    expect(getPlaylistReferenceSearchTerm('recommend songs such as coffee shop music')).toBe('coffee shop');
    expect(getPlaylistReferenceSearchTerm('put on some workout songs')).toBe('workout');
    expect(getPlaylistReferenceSearchTerm('play a playlist for my road trip')).toBe('road trip');
  });

  it.each([
    ['play sad songs', [60, 120]],
    ['play sad slow songs', [60, 85]],
    ['play happy music', [80, 150]],
    ['find slow songs', [50, 85]],
    ['play workout music', [120, 170]],
    ['play fast songs', [105, 160]],
    ['play happy workout music', [120, 150]],
    ['recommend coffee shop music', [60, 110]],
    ['suggest songs for rainy days', [55, 100]],
    ['play late-night music', [60, 95]],
    ['play classical music', undefined],
    ['play slow upbeat songs', undefined],
  ])('suggests a conservative BPM range for "%s"', (prompt, range) => {
    expect(getBpmRangeForMusicRequest(prompt)).toEqual(range);
  });

  it('uses mood tag candidates separately from tempo descriptors', () => {
    expect(getMoodTagCandidates('play happy songs')).toContain('happy');
    expect(getMoodTagCandidates('play sad songs')).toContain('sad');
    expect(getMoodTagCandidates('play fast songs')).toEqual([]);
    expect(getMoodTagCandidates('play me some sad slow songs')).toContain('sad');
    expect(getMoodTagCandidates('play me some sad slow songs')).not.toContain('slow');
    expect(getMoodTagCandidates('play some slow songs')).toEqual([]);
    expect(getMoodTagCandidates('play happy workout music')).toContain('happy');
    expect(getMoodTagCandidates('play happy workout music')).toContain('workout');
  });

  it('maps scene requests to common local genres', () => {
    expect(getGenreCandidatesForMusicRequest('recommend coffee shop music')).toContain('Jazz');
    expect(getGenreCandidatesForMusicRequest('songs for rainy days')).toContain('Ambient');
    expect(getGenreCandidatesForMusicRequest('late-night music')).toContain('Downtempo');
  });

  it('does not interpret a mood keyword as an artist', () => {
    expect(getDirectArtistRequest('play me some sad songs')).toBeUndefined();
    expect(getDirectArtistRequest('play Radiohead songs')).toBe('Radiohead');
  });

  it.each([
    ['play me something like Radiohead', 'Radiohead'],
    ['recommend songs like Radiohead', 'Radiohead'],
    ['play music like Radiohead', 'Radiohead'],
    ['find bands similar to The Cure', 'The Cure'],
    ['play artists like The Smashing Pumpkins', 'The Smashing Pumpkins'],
    ['play something like sad songs', undefined],
    ['play songs such as coffee shop music', undefined],
  ])('extracts a similar-artist seed from "%s"', (prompt, artist) => {
    expect(getSimilarArtistSeed(prompt)).toBe(artist);
  });

  it.each([
    ['give me some sad songs recommendations', false],
    ['recommend songs based on my listening history', true],
    ['give me personalized recommendations', true],
  ])('recognizes profile-based recommendation intent in "%s"', (prompt, expected) => {
    expect(isPersonalizedRecommendationRequest(prompt)).toBe(expected);
  });
});
