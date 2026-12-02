import type { ListenBrainzRecommendation } from '/@/shared/types/assistant';
import type { Song } from '/@/shared/types/domain-types';

import { matchesTrackReference } from './track-reference';

export type ListenBrainzRecordingScore = {
    recordingMbid: string;
    score: number;
};

export const matchesListenBrainzRecommendation = (
    song: Pick<Song, 'artistName' | 'mbzRecordingId' | 'name'>,
    recommendation: ListenBrainzRecommendation,
): boolean =>
    song.mbzRecordingId === recommendation.recordingMbid ||
    matchesTrackReference(song, recommendation);

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

const isRecordingMbid = (value: unknown): value is string =>
    typeof value === 'string' &&
    /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value);

export const parseListenBrainzRecordingScores = (
    response: unknown,
): ListenBrainzRecordingScore[] => {
    if (!isRecord(response) || !isRecord(response.payload) || !Array.isArray(response.payload.mbids)) {
        return [];
    }

    return response.payload.mbids.flatMap((entry) => {
        if (!isRecord(entry) || !isRecordingMbid(entry.recording_mbid)) return [];
        return [{
            recordingMbid: entry.recording_mbid,
            score: typeof entry.score === 'number' ? entry.score : 0,
        }];
    });
};

export const parseListenBrainzRecordingMetadata = (
    scores: ListenBrainzRecordingScore[],
    response: unknown,
): ListenBrainzRecommendation[] => {
    if (!isRecord(response)) return [];

    return scores.flatMap(({ recordingMbid, score }) => {
        const metadata = response[recordingMbid];
        if (!isRecord(metadata) || !isRecord(metadata.recording) || !isRecord(metadata.artist)) {
            return [];
        }

        const title = metadata.recording.name;
        const artist = metadata.artist.name;
        if (typeof title !== 'string' || typeof artist !== 'string' || !title.trim() || !artist.trim()) {
            return [];
        }

        return [{
            artist: artist.trim(),
            recordingMbid,
            score,
            title: title.trim(),
        }];
    });
};
