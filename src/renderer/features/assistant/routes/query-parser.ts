const STYLE_KEYWORDS = new RegExp(
  `\\b(?:${[
    'acoustic', 'afro[ -]?beat(?:s)?', 'album', 'alternative', 'ambient', 'amapiano', 'angry',
    'anxious', 'arabic', 'autumn', 'background', 'barbecue', 'bebop', 'bedtime', 'beach',
    'big[ -]?band', 'bittersweet', 'blue', 'bluegrass', 'blues', 'bossa[ -]?nova', 'bouncy',
    'breakbeat', 'breakup', 'britpop', 'brunch',
    'calm', 'carefree', 'celebratory', 'chill', 'chillout', 'cleaning', 'coding', 'commute',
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
    'passionate', 'peaceful', 'positive', 'pop', 'powerful', 'pregame', 'punk', 'rainy[ -]?day',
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
  /\b(?:music|songs?|tracks?|play|listen to|put on)\b/i.test(message);

export const getPlaylistReferenceSearchTerm = (message: string): string =>
  message
    .replace(
      /\b(?:play|please|me|my|make|create|build|find|search|recommend|give|pick|put|listen|to|on|yes|yeah|sure|okay|ok|a|an|the|some|something|that|fits?|for|playlist|mix|list|music|songs?|tracks?|tunes?|with)\b/gi,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim();
