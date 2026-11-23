export interface AssistantTool {
  name: string;
  description: string;
  parameters: Record<string, any>;
}

export interface AssistantMessage {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: Array<{
    function: {
      name: string;
      arguments: string;
    };
  }>;
  searchResults?: any;
}