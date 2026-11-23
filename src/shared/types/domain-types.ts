// This file contains domain types used throughout the application.
// It's a shared file that can be imported by both main and renderer processes.

export interface Track {
    id: string;
    title: string;
    artist: string;
    album: string;
    duration: number; // in seconds
    bpm?: number;
    key?: string;
    genres: string[];
    year: number;
    starred: boolean;
    plays: number;
    lastPlayed?: Date;
}

export interface LibraryOverview {
    genres: string[];
    decades: number[];
    topArtists: {
        artist: string;
        trackCount: number;
    }[];
    totalTracks: number;
}

export interface SearchTracksParams {
    genres?: string[];
    yearRange?: [number, number];
    bpmRange?: [number, number];
    artists?: string[];
    starredOnly?: boolean;
    minPlays?: number;
    maxPlays?: number;
    limit?: number;
}