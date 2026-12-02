import { describe, expect, it } from 'vitest';

import {
    matchesListenBrainzRecommendation,
    parseListenBrainzRecordingMetadata,
    parseListenBrainzRecordingScores,
} from './listenbrainz-recommendations';

const recordingMbid = 'e97f805a-ab48-4c52-855e-07049142113d';
const recommendation = {
    artist: 'Portishead',
    recordingMbid,
    score: 9.345,
    title: 'Strangers',
};

describe('ListenBrainz recommendation parsing', () => {
    it('matches library tracks by MBID or exact title and artist', () => {
        expect(
            matchesListenBrainzRecommendation(
                { artistName: 'Different Artist', mbzRecordingId: recordingMbid, name: 'Different Title' },
                recommendation,
            ),
        ).toBe(true);
        expect(
            matchesListenBrainzRecommendation(
                { artistName: 'portishead', mbzRecordingId: null, name: ' strangers ' },
                recommendation,
            ),
        ).toBe(true);
        expect(
            matchesListenBrainzRecommendation(
                { artistName: 'Other Artist', mbzRecordingId: null, name: 'Strangers' },
                recommendation,
            ),
        ).toBe(false);
    });

    it('parses valid recording MBIDs and scores', () => {
        expect(
            parseListenBrainzRecordingScores({
                payload: {
                    mbids: [
                        { recording_mbid: recordingMbid, score: 9.345 },
                        { recording_mbid: 'not-an-mbid', score: 1 },
                    ],
                },
            }),
        ).toEqual([{ recordingMbid, score: 9.345 }]);
    });

    it('maps recording metadata and ignores missing records', () => {
        const scores = [{ recordingMbid, score: 9.345 }];

        expect(
            parseListenBrainzRecordingMetadata(scores, {
                [recordingMbid]: {
                    artist: { name: 'Portishead' },
                    recording: { name: 'Strangers' },
                },
            }),
        ).toEqual([{
            artist: 'Portishead',
            recordingMbid,
            score: 9.345,
            title: 'Strangers',
        }]);
        expect(parseListenBrainzRecordingMetadata(scores, {})).toEqual([]);
    });
});
