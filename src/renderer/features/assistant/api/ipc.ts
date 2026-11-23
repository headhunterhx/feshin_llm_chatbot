import { invoke } from '@tauri-apps/api/tauri';
import { OllamaConfig } from './ollama-provider';

export interface AssistantSettings {
  ollamaUrl: string;
  model: string;
  keepAlive: number;
  enabled: boolean;
}

export class AssistantIPC {
  static async checkOllamaConnection(url: string): Promise<boolean> {
    try {
      const result = await invoke('check_ollama_connection', { url });
      return result as boolean;
    } catch (error) {
      console.error('Failed to check Ollama connection via IPC:', error);
      return false;
    }
  }

  static async getOllamaConfig(): Promise<OllamaConfig> {
    try {
      const config = await invoke('get_ollama_config');
      return config as OllamaConfig;
    } catch (error) {
      console.error('Failed to get Ollama config via IPC:', error);
      throw error;
    }
  }

  static async setOllamaConfig(config: OllamaConfig): Promise<void> {
    try {
      await invoke('set_ollama_config', { config });
    } catch (error) {
      console.error('Failed to set Ollama config via IPC:', error);
      throw error;
    }
  }

  static async initializeAssistant(): Promise<void> {
    try {
      await invoke('initialize_assistant');
    } catch (error) {
      console.error('Failed to initialize assistant via IPC:', error);
      throw error;
    }
  }

  static async generateResponse(
    messages: { role: string; content: string }[],
    tools: any[]
  ): Promise<any> {
    try {
      const result = await invoke('generate_assistant_response', { messages, tools });
      return result;
    } catch (error) {
      console.error('Failed to generate assistant response via IPC:', error);
      throw error;
    }
  }

  static async getLibraryOverview(): Promise<any> {
    try {
      const result = await invoke('get_library_overview');
      return result;
    } catch (error) {
      console.error('Failed to get library overview via IPC:', error);
      throw error;
    }
  }

  static async searchTracks(params: any): Promise<any> {
    try {
      const result = await invoke('search_tracks', { params });
      return result;
    } catch (error) {
      console.error('Failed to search tracks via IPC:', error);
      throw error;
    }
  }
}