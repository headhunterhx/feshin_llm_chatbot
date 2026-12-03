import type { Song } from '/@/shared/types/domain-types';

export const matchesTrackReference = (
    song: Pick<Song, 'artistName' | 'name'> & Partial<Pick<Song, 'mbzRecordingId'>>,
    reference: {
        alternateTitles?: string[];
        artist: string;
        recordingMbid?: string;
        title: string;
    },
): boolean => {
    if (
        reference.recordingMbid &&
        song.mbzRecordingId?.toLowerCase() === reference.recordingMbid.toLowerCase()
    ) {
        return true;
    }

    const normalize = (value: string) =>
        value
            .normalize('NFKD')
            .replace(/\p{Diacritic}/gu, '')
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, ' ')
            .trim();
    const songTitle = normalize(song.name);
    const titles = [reference.title, ...(reference.alternateTitles ?? [])];

    return (
        normalize(song.artistName) === normalize(reference.artist) &&
        titles.some((title) => normalize(title) === songTitle)
    );
};
