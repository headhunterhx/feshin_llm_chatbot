import type { BpmRange } from '../api/bpm-filter';

const STYLE_KEYWORDS = new RegExp(
  `\\b(?:${[
    'acoustic', 'afro[ -]?beat(?:s)?', 'album', 'alternative', 'ambient', 'amapiano', 'angry',
    'anxious', 'arabic', 'autumn', 'background', 'barbecue', 'bebop', 'bedtime', 'beach',
    'big[ -]?band', 'bittersweet', 'blue', 'bluegrass', 'blues', 'bossa[ -]?nova', 'bouncy',
    'breakbeat', 'breakup', 'britpop', 'brunch',
    'calm', 'cafe', 'café', 'carefree', 'celebratory', 'chill', 'chillout', 'cleaning', 'coding',
    'coffee[ -]?shop', 'commute',
    'classical', 'confident', 'comforting', 'country', 'cooking', 'dark', 'date[ -]?night',
    'cumbia', 'dance', 'dancehall', 'dinner', 'disco', 'downtempo', 'dreamy', 'driving',
    'dramatic', 'drum[ -]?and[ -]?bass', 'dub', 'dubstep', 'edm', 'electronic', 'emo',
    'emotional', 'empowering', 'energetic', 'evening', 'epic', 'exercise', 'fast',
    'feel[ -]?good', 'flamenco', 'folk', 'focus', 'fun', 'funk', 'garage', 'gaming', 'gentle',
    'gloomy', 'gospel', 'grime', 'grunge', 'gym', 'happy', 'hardcore', 'heartbreak(?:ing)?',
    'heartbroken', 'high[ -]?energy', 'hip[ -]?hop', 'hopeful', 'house', 'hype(?:d)?', 'indie',
    'instrumental', 'intense', 'introspective', 'jazz(?:y|[ -]?fusion|[ -]?funk)?', 'j-?pop',
    'joyful', 'k-?pop', 'laid[ -]?back',
    'late[ -]?night', 'lonely', 'love', 'lovesick', 'low[ -]?(?:energy|key)', 'mellow',
    'melanchol(?:y|ic)', 'meditation', 'metal', 'metalcore', 'mood(?:y)?', 'morning',
    'motivational', 'mysterious', 'new[ -]?wave', 'night(?:[ -]?time)?', 'nostalgic',
    'latin', 'lo[ -]?fi', 'optimistic', 'opera', 'orchestral', 'party',
    'passionate', 'peaceful', 'positive', 'pop', 'powerful', 'pregame', 'punk', 'rainy[ -]?days?',
    'r[& -]?b', 'rap', 'reading', 'reflective', 'reggae', 'reggaeton', 'relax(?:ed|ing)?',
    'rhythm[ -]?(?:and[ -]?)?blues', 'romantic', 'rock', 'road[ -]?trip', 'running', 'sad',
    'salsa', 'samba', 'sensual', 'sexy', 'shower', 'singer[ -]?songwriter', 'ska', 'sleep',
    'slow', 'soft', 'sleepy', 'soothing', 'soul', 'soundtrack', 'study', 'summer', 'sunrise',
    'sunset', 'swing', 'synth[ -]?pop', 'techno', 'tender', 'throwback', 'trance', 'trap',
    'travel', 'trip[ -]?hop', 'triumphant', 'upbeat', 'uplifting', 'vaporwave', 'vulnerable',
    'wedding', 'wistful', 'winter', 'work', 'workout', 'world', 'yoga',
  ].join('|')})\\b`,
  'i',
);

const SCENE_KEYWORDS =
  /\b(?:coffee[ -]?shop|cafe|café|rainy[ -]?days?|late[ -]?night|night[ -]?time)\b/i;

const SCENE_GENRE_GROUPS: { keywords: RegExp; genres: string[] }[] = [
  {
    keywords: /\b(?:coffee[ -]?shop|cafe|café)\b/i,
    genres: ['Acoustic', 'Bossa Nova', 'Jazz', 'Lo-fi', 'Soul'],
  },
  {
    keywords: /\brainy[ -]?days?\b/i,
    genres: ['Acoustic', 'Ambient', 'Folk', 'Indie', 'Trip-hop'],
  },
  {
    keywords: /\b(?:late[ -]?night|night[ -]?time)\b/i,
    genres: ['Ambient', 'Downtempo', 'Jazz', 'Lo-fi', 'Soul', 'Trip-hop'],
  },
];

const BPM_PREFERENCES: { keywords: RegExp; range: BpmRange }[] = [
  { keywords: /\b(?:slow|sleep(?:y)?|bedtime)\b/i, range: [50, 85] },
  { keywords: /\b(?:coffee[ -]?shop|cafe|café)\b/i, range: [60, 110] },
  { keywords: /\brainy[ -]?days?\b/i, range: [55, 100] },
  { keywords: /\b(?:calm|chill|peaceful|relax(?:ed|ing)?|soft|soothing|late[ -]?night)\b/i, range: [60, 100] },
  { keywords: /\b(?:sad|heartbreak(?:ing)?|heartbroken|lonely|melanchol(?:y|ic)|wistful|reflective)\b/i, range: [60, 120] },
  { keywords: /\b(?:happy|joyful|cheerful|positive|feel[ -]?good|carefree)\b/i, range: [80, 150] },
  { keywords: /\b(?:upbeat|energetic|hype(?:d)?|party|dance|fast)\b/i, range: [105, 160] },
  { keywords: /\b(?:workout|gym|running|exercise)\b/i, range: [120, 170] },
  { keywords: /\b(?:focus|study|coding|reading)\b/i, range: [70, 115] },
  { keywords: /\bmorning\b/i, range: [90, 115] },
  { keywords: /\bevening\b/i, range: [70, 100] },
  { keywords: /\bnight(?:[ -]?time)?\b/i, range: [55, 95] },
];

const MOOD_TAG_GROUPS: { keywords: RegExp; tags: string[] }[] = [
  {
    keywords: /\b(?:sad|heartbreak(?:ing)?|heartbroken|lonely|melanchol(?:y|ic)|reflective|wistful|gloomy)\b/i,
    tags: ['sad', 'melancholy', 'melancholic', 'heartbroken', 'lonely', 'reflective'],
  },
  {
    keywords: /\b(?:happy|joyful|cheerful|positive|feel[ -]?good|carefree)\b/i,
    tags: ['happy', 'joyful', 'cheerful', 'feel good', 'positive'],
  },
  {
    keywords: /\b(?:calm|chill|peaceful|relax(?:ed|ing)?|soothing)\b/i,
    tags: ['calm', 'chill', 'peaceful', 'relaxing', 'soothing'],
  },
  {
    keywords: /\b(?:upbeat|energetic|hype(?:d)?|workout|gym|running|exercise)\b/i,
    tags: ['upbeat', 'energetic', 'workout', 'exercise'],
  },
];

export const getBpmRangeForMusicRequest = (message: string): BpmRange | undefined => {
  const ranges = BPM_PREFERENCES
    .filter(({ keywords }) => keywords.test(message))
    .map(({ range }) => range);
  if (ranges.length === 0) return undefined;

  const min = Math.max(...ranges.map(([rangeMin]) => rangeMin));
  const max = Math.min(...ranges.map(([, rangeMax]) => rangeMax));
  return max - min >= 20 ? [min, max] : undefined;
};

export const getMoodTagCandidates = (message: string): string[] =>
  [...new Set(MOOD_TAG_GROUPS
    .filter(({ keywords }) => keywords.test(message))
    .flatMap(({ tags }) => tags))];

export const getGenreCandidatesForMusicRequest = (message: string): string[] =>
  [...new Set(SCENE_GENRE_GROUPS
    .filter(({ keywords }) => keywords.test(message))
    .flatMap(({ genres }) => genres))];

export const getSimilarArtistSeed = (message: string): string | undefined => {
  const candidate = message.match(
    /\b(?:similar\s+to|in\s+the\s+style\s+of|inspired\s+by|based\s+on|(?:something|artists?|bands?|music|songs?|tracks?)\s+(?:like|such\s+as))\s+(.+?)\s*(?:\b(?:songs?|tracks?|music|playlist|mix)\b)?(?:\s+please)?[.!?]*$/i,
  )?.[1]
    ?.replace(/^(?:the\s+)?(?:band|artist)\s+/i, '')
    .replace(/\s+(?:but|with)\s+.+$/i, '')
    .replace(/[.!?,;]+$/, '')
    .trim();

  return candidate &&
    candidate.length <= 100 &&
    !SCENE_KEYWORDS.test(candidate) &&
    !(STYLE_KEYWORDS.test(candidate) && candidate.split(/\s+/).length === 1)
    ? candidate
    : undefined;
};

export const isPersonalizedRecommendationRequest = (message: string): boolean =>
  /\b(?:personalized|listenbrainz|listening (?:history|profile)|my taste|based on (?:my )?listening (?:history|profile))\b/i.test(
    message,
  );

export const getDirectArtistRequest = (message: string): string | undefined => {
  const candidate = (
    message.match(/\b(?:songs?|tracks?)\s+(?:by|from)\s+(.+?)\s*$/i)?.[1] ??
    message.match(
      /\b(?:play|listen to|put on)\s+(?:(?:please|me|some|the|a)\s+)*(.+?)(?:\s+(?:songs?|tracks?))?(?:\s+please)?[.!?]*$/i,
    )?.[1]
  )?.replace(/[.!?,;]+$/, '').trim();

  return candidate &&
    !STYLE_KEYWORDS.test(candidate) &&
    !/\b(?:guitar|mix|music|ost|piano|playlist|score|something|soundtrack|tracks?)\b/i.test(candidate)
    ? candidate
    : undefined;
};

export const isStyleBasedMusicRequest = (message: string): boolean =>
  STYLE_KEYWORDS.test(message) &&
  /\b(?:music|songs?|tracks?|play|listen to|put on|recommend(?:ations?)?|suggest(?:ions?)?)\b/i.test(
    message,
  );

export const getPlaylistReferenceSearchTerm = (message: string): string =>
  message
    .replace(
      /\b(?:play|please|me|my|make|create|build|find|search|recommend(?:ations?)?|suggest(?:ions?)?|give|pick|put|listen|to|on|yes|yeah|sure|okay|ok|a|an|the|some|something|that|fits?|for|like|such|as|etc|playlist|mix|list|music|songs?|tracks?|tunes?|with)\b/gi,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim();
