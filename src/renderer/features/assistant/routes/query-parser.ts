export const getDirectArtistRequest = (message: string): string | undefined => {
  const candidate = (
    message.match(/\b(?:songs?|tracks?)\s+(?:by|from)\s+(.+?)\s*$/i)?.[1] ??
    message.match(
      /\b(?:play|listen to|put on)\s+(?:(?:please|me|some|the|a)\s+)*(.+?)(?:\s+(?:songs?|tracks?))?(?:\s+please)?[.!?]*$/i,
    )?.[1]
  )?.replace(/[.!?,;]+$/, '').trim();

  return candidate &&
    !/\b(?:acoustic|album|ambient|blues|calm|chill|classical|country|dance|disco|downtempo|electronic|folk|focus|funk|guitar|hip[ -]?hop|indie|instrumental|jazz|late[ -]?night|mellow|metal|mix|music|ost|piano|playlist|pop|punk|reggae|relax(?:ed)?|rock|score|sleep|soft|something|soul|slow|study|soundtrack|techno|tracks?|upbeat|workout)\b/i.test(
      candidate,
    )
    ? candidate
    : undefined;
};

export const isStyleBasedMusicRequest = (message: string): boolean =>
  /\b(?:acoustic|ambient|blues|bedtime|calm|chill|classical|country|dance|disco|downtempo|edm|electronic|evening|folk|focus|funk|hip[ -]?hop|house|indie|instrumental|jazz|late[ -]?night|mellow|metal|night(?:[ -]?time)?|pop|punk|reggae|relax(?:ed)?|rock|sleep|soft|soul|slow|study|techno|trance|workout)\b/i.test(
    message,
  ) &&
  /\b(?:music|songs?|tracks?|play|listen to|put on)\b/i.test(message);

export const getPlaylistReferenceSearchTerm = (message: string): string =>
  message
    .replace(
      /\b(?:play|please|me|make|create|build|find|search|yes|yeah|sure|okay|ok|a|an|the|some|something|that|fits?|for|playlist|mix|list|music|songs?|tracks?|with)\b/gi,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim();
