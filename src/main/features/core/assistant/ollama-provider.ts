import { randomUUID } from 'crypto';

import { store } from '../settings';

import log from '/@/main/logger';
import {
    type AssistantChatOptions,
    type AssistantChatResult,
    type AssistantProvider,
    type AssistantSettings,
    type AssistantStatus,
    type AssistantToolCall,
} from '/@/shared/types/assistant';

const STATUS_TIMEOUT_MS = 1500;
const CHAT_TIMEOUT_MS = 120000;
const DEFAULT_MODEL = 'qwen3.8:latest';

const SETTINGS_KEYS = {
    enabled: 'assistant_enabled',
    keepAlive: 'assistant_ollama_keep_alive',
    model: 'assistant_ollama_model',
    url: 'assistant_ollama_url',
};

export const readAssistantSettings = (): AssistantSettings => {
    const storedModel = String(store.get(SETTINGS_KEYS.model) ?? DEFAULT_MODEL);
    const model = ['qwen3:14b', 'qwen4'].includes(storedModel) ? DEFAULT_MODEL : storedModel;
    if (model !== storedModel) {
        store.set(SETTINGS_KEYS.model, model);
    }

    return {
        enabled: store.get(SETTINGS_KEYS.enabled) === true,
        keepAlive: String(store.get(SETTINGS_KEYS.keepAlive) ?? '5m'),
        model,
        ollamaUrl: String(store.get(SETTINGS_KEYS.url) ?? 'http://localhost:11434'),
    };
};

export const writeAssistantSettings = (updates: Partial<AssistantSettings>) => {
    if (updates.enabled !== undefined) {
        store.set(SETTINGS_KEYS.enabled, updates.enabled);
    }

    if (updates.ollamaUrl !== undefined) {
        store.set(SETTINGS_KEYS.url, updates.ollamaUrl);
    }

    if (updates.model !== undefined) {
        store.set(SETTINGS_KEYS.model, updates.model);
    }

    if (updates.keepAlive !== undefined) {
        store.set(SETTINGS_KEYS.keepAlive, updates.keepAlive);
    }
};

const baseUrl = (url: string) => {
    return url.replace(/\/+$/, '');
};

export class OllamaProvider implements AssistantProvider {
    async chat(options: AssistantChatOptions): Promise<AssistantChatResult> {
        const { keepAlive, model, ollamaUrl } = readAssistantSettings();
        const timeoutMs = options.timeoutMs ?? CHAT_TIMEOUT_MS;
        const generationOptions: Record<string, number> = {
            num_ctx: 8192, // ponytail: cap context; raise if tool rounds outgrow 8k.
            repeat_penalty: 1.1,
        };

        const body: Record<string, unknown> = {
            keep_alive: keepAlive,
            messages: options.messages.map(({ content, role, toolCalls, toolName }) => ({
                content,
                role,
                ...(toolCalls?.length
                    ? {
                          tool_calls: toolCalls.map(({ function: functionCall }) => ({
                              function: functionCall,
                              type: 'function',
                          })),
                      }
                    : {}),
                ...(toolName ? { tool_name: toolName } : {}),
            })),
            model,
            options: generationOptions,
            stream: false,
            think: false,
        };

        if (options.tools && options.tools.length > 0) {
            body.tools = options.tools.map(({ description, name, parameters, type }) => ({
                function: { description, name, parameters },
                type,
            }));
        }

        const sendChat = (requestBody: Record<string, unknown>) =>
            fetch(`${baseUrl(ollamaUrl)}/api/chat`, {
                body: JSON.stringify(requestBody),
                headers: { 'Content-Type': 'application/json' },
                method: 'POST',
                signal: AbortSignal.timeout(timeoutMs),
            });

        let response = await sendChat(body);
        if (!response.ok) {
            const responseText = (await response.text()).trim();
            if (
                response.status === 500 &&
                responseText.includes('prediction aborted, token repeat limit reached')
            ) {
                log.warn(
                    'Ollama hit its token repeat limit; retrying with stricter generation options',
                    {
                        model,
                    },
                );
                response = await sendChat({
                    ...body,
                    options: {
                        ...generationOptions,
                        num_predict: 512,
                        repeat_last_n: 256,
                        repeat_penalty: 1.3,
                        temperature: 0.7,
                        top_k: 40,
                    },
                });
            } else {
                const detail = responseText ? `: ${responseText.slice(0, 1000)}` : '';
                throw new Error(`Ollama responded with HTTP ${response.status}${detail}`);
            }
        }

        if (!response.ok) {
            const responseText = (await response.text()).trim();
            if (responseText.includes('prediction aborted, token repeat limit reached')) {
                throw new Error(
                    `The Ollama model "${model}" repeatedly generated the same token. Try starting a new chat or selecting a different model.`,
                );
            }
            const detail = responseText ? `: ${responseText.slice(0, 1000)}` : '';
            throw new Error(`Ollama retry responded with HTTP ${response.status}${detail}`);
        }

        const data = (await response.json()) as {
            eval_count?: number;
            message?: {
                content?: string;
                tool_calls?: { function: { arguments: unknown; name: string } }[];
            };
            model?: string;
            prompt_eval_count?: number;
        };

        const toolCalls: AssistantToolCall[] = (data.message?.tool_calls ?? []).map((call) => {
            let argumentsValue: Record<string, unknown> = {};
            if (typeof call.function.arguments === 'string') {
                try {
                    const parsed = JSON.parse(call.function.arguments);
                    if (typeof parsed === 'object' && parsed !== null) {
                        argumentsValue = parsed as Record<string, unknown>;
                    }
                } catch {
                    argumentsValue = {};
                }
            } else if (
                typeof call.function.arguments === 'object' &&
                call.function.arguments !== null
            ) {
                argumentsValue = call.function.arguments as Record<string, unknown>;
            }
            return {
                function: {
                    arguments: argumentsValue,
                    name: call.function.name,
                },
                id: randomUUID(),
            };
        });

        return {
            message: {
                content: data.message?.content ?? '',
                role: 'assistant',
                toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
            },
            model: data.model ?? model,
            usage:
                data.prompt_eval_count !== undefined && data.eval_count !== undefined
                    ? {
                          completionTokens: data.eval_count,
                          promptTokens: data.prompt_eval_count,
                      }
                    : undefined,
        };
    }

    async getStatus(): Promise<AssistantStatus> {
        const { ollamaUrl } = readAssistantSettings();

        try {
            const response = await fetch(`${baseUrl(ollamaUrl)}/api/version`, {
                method: 'GET',
                signal: AbortSignal.timeout(STATUS_TIMEOUT_MS),
            });

            if (!response.ok) {
                return 'offline';
            }

            return 'online';
        } catch (error) {
            log.debug('Ollama status check failed', { error: String(error) });
            return 'offline';
        }
    }
}
