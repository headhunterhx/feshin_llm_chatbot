import { ipcRenderer } from 'electron';

import type {
    AssistantChatOptions,
    AssistantChatResult,
    AssistantSettings,
    AssistantStatus,
    GetLibraryOverviewResult,
    SearchTracksResult,
} from '/@/shared/types/assistant';

const getStatus = (): Promise<AssistantStatus> => {
    return ipcRenderer.invoke('assistant-status');
};

const chat = (options: AssistantChatOptions): Promise<AssistantChatResult> => {
    return ipcRenderer.invoke('assistant-chat', options);
};

const getSettings = (): Promise<AssistantSettings> => {
    return ipcRenderer.invoke('assistant-settings-get');
};

const setSettings = (
    settings: Partial<AssistantSettings>,
): Promise<AssistantSettings> => {
    return ipcRenderer.invoke('assistant-settings-set', settings);
};

const getTools = (): Promise<Record<string, unknown>[]> => {
    return ipcRenderer.invoke('assistant-tools-get');
};

export const assistant = {
    chat,
    getSettings,
    getStatus,
    getTools,
    setSettings,
};

export type Assistant = typeof assistant;
