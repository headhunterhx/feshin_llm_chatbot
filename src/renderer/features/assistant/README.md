# Assistant Feature

This feature implements an AI-powered music assistant that helps users find and manage their music library using natural language.

## Features Implemented

1. **Chat UI with message list and input** (Phase 1c)
   - Clean chat interface with user and assistant messages
   - Message list showing conversation history
   - Input field with send button
   - Loading states and error handling

2. **Result card, Play now, Save as playlist with confirm** (Phase 1d)
   - Result cards for search results
   - Play now functionality 
   - Save as playlist functionality with confirmation

## Architecture

### Components
- `ChatWindow` - Main chat interface container
- `MessageList` - Displays conversation messages and results
- `ChatInput` - Input field with send button
- `AssistantRoute` - Route component that handles initialization and user input

### API Layer
- `AssistantAPI` - Main API interface for assistant functionality
- `MockAssistantAPI` - Mock implementation for development
- `AssistantIPC` - IPC layer for communication with main process
- `OllamaProvider` - Integration with Ollama LLM

### Store
- `useAssistantStore` - Global store for assistant state management

## Usage

The assistant can be accessed through the `/assistant` route. Users can:
1. Ask for library overview
2. Search tracks by various criteria
3. Use public Deezer playlists as references for playlist, mood, and genre requests, falling back to ListenBrainz when no library tracks match
4. Get personalized recommendations from a configured ListenBrainz profile
5. Play tracks directly from results
6. Save playlists from search results

## Ollama Mode

The assistant connects to Ollama through Electron IPC. If Ollama is offline or unreachable, the assistant reports that status without hanging.

## Future Enhancements

- More sophisticated natural language processing
- Advanced playlist creation features
- Voice input support
- Personalized recommendations based on listening history