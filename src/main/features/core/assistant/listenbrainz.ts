import { app } from 'electron';

import type { ListenBrainzRecommendation } from '/@/shared/types/assistant';
import {
    parseListenBrainzRecordingMetadata,
    parseListenBrainzRecordingScores,
} from '/@/shared/utils/listenbrainz-recommendations';

const API_ROOT = 'https://api.listenbrainz.org/1';
const MIN_REQUEST_INTERVAL_MS = 1100;
let lastRequestStartedAt = 0;
let requestQueue: Promise<void> = Promise.resolve();

const wait = (milliseconds: number) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds));

export const listenBrainzFetch = async (url: string, init?: RequestInit): Promise<Response> => {
    const previousRequest = requestQueue;
    let releaseRequest: () => void = () => undefined;
    requestQueue = new Promise<void>((resolve) => {
        releaseRequest = resolve;
    });
    await previousRequest;

    try {
        const waitForRateLimit = MIN_REQUEST_INTERVAL_MS - (Date.now() - lastRequestStartedAt);
        if (waitForRateLimit > 0) await wait(waitForRateLimit);
        lastRequestStartedAt = Date.now();

        const headers = new Headers(init?.headers);
        headers.set('Accept', 'application/json');
        headers.set('User-Agent', `Feishin/${app.getVersion()} (https://github.com/jeffvli/feishin)`);

        return await fetch(url, {
            ...init,
            headers,
            signal: AbortSignal.timeout(10000),
        });
    } finally {
        releaseRequest();
    }
};

export const fetchListenBrainzRecommendations = async (
    username: string,
    limit: number,
): Promise<ListenBrainzRecommendation[]> => {
    const recommendationsResponse = await listenBrainzFetch(
        `${API_ROOT}/cf/recommendation/user/${encodeURIComponent(username)}/recording?count=${limit}`,
    );
    if (recommendationsResponse.status === 204) return [];
    if (!recommendationsResponse.ok) {
        throw new Error(
            `ListenBrainz recommendations request failed with HTTP ${recommendationsResponse.status}`,
        );
    }

    const scores = parseListenBrainzRecordingScores(await recommendationsResponse.json());
    if (scores.length === 0) return [];

    const metadataResponse = await listenBrainzFetch(`${API_ROOT}/metadata/recording/`, {
        body: JSON.stringify({
            inc: 'artist',
            recording_mbids: scores.map(({ recordingMbid }) => recordingMbid),
        }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
    });
    if (!metadataResponse.ok) {
        throw new Error(
            `ListenBrainz recording metadata request failed with HTTP ${metadataResponse.status}`,
        );
    }

    return parseListenBrainzRecordingMetadata(scores, await metadataResponse.json());
};
