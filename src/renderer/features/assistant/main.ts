import { AssistantAPI } from './api/assistant-api';
import { useAssistantStore } from './store';

// Initialize the assistant when the app loads
export async function initializeAssistant(): Promise<void> {
  try {
    const assistantAPI = AssistantAPI.getInstance();
    await assistantAPI.initialize();
    console.log('Assistant initialized in renderer');
  } catch (error) {
    console.error('Failed to initialize assistant:', error);
  }
}

// Check if assistant is connected
export async function checkConnection(): Promise<boolean> {
  try {
    const assistantAPI = AssistantAPI.getInstance();
    return await assistantAPI.isConnected();
  } catch (error) {
    console.error('Failed to check assistant connection:', error);
    return false;
  }
}

// Get library overview
export async function getLibraryOverview(): Promise<any> {
  try {
    const assistantAPI = AssistantAPI.getInstance();
    if (!(await assistantAPI.isConnected())) {
      throw new Error('Assistant not connected');
    }
    return await assistantAPI.getLibraryOverview();
  } catch (error) {
    console.error('Failed to get library overview:', error);
    throw error;
  }
}

// Search tracks
export async function searchTracks(params: any): Promise<any> {
  try {
    const assistantAPI = AssistantAPI.getInstance();
    if (!(await assistantAPI.isConnected())) {
      throw new Error('Assistant not connected');
    }
    return await assistantAPI.searchTracks(params);
  } catch (error) {
    console.error('Failed to search tracks:', error);
    throw error;
  }
}

// Generate response
export async function generateResponse(
  messages: any[],
  tools: any[]
): Promise<any> {
  try {
    const assistantAPI = AssistantAPI.getInstance();
    if (!(await assistantAPI.isConnected())) {
      throw new Error('Assistant not connected');
    }
    return await assistantAPI.generateResponse(messages, tools);
  } catch (error) {
    console.error('Failed to generate response:', error);
    throw error;
  }
}