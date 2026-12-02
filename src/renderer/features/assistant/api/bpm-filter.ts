import type { Song } from '/@/shared/types/domain-types';

export type BpmRange = [number, number];

export const filterTracksByBpm = (tracks: Song[], range: BpmRange): Song[] => {
    const min = Math.max(0, range[0]);
    const max = Math.max(min, range[1]);

    const matches = tracks.filter(
        (track) => track.bpm !== null && track.bpm >= min && track.bpm <= max,
    );

    return matches.length > 0 ? matches : tracks.filter((track) => track.bpm === null);
};
