/**
 * Server-sent-events reader for streaming chat completions.
 *
 * The playground streams POST /v1/chat/completions directly from the
 * browser and measures time to first token client-side (design spec),
 * so the badge numbers are honest browser observations rather than
 * server self-reporting.
 */
import { ApiError, decodeError } from './http';
import type { ApiErrorBody } from '../types/api';

export interface StreamChunk {
  choices: Array<{
    delta: { content?: string };
    finish_reason: string | null;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface StreamCallbacks {
  /** Called once with the first generated content token. */
  onFirstToken: () => void;
  /** Called for every generated content chunk, in order. */
  onContent: (text: string) => void;
  /** Called when the stream carries a usage block. */
  onUsage: (usage: NonNullable<StreamChunk['usage']>) => void;
}

export interface StreamResult {
  /** Milliseconds from request start to the first content token. */
  ttftMs: number;
  /** Milliseconds from request start to the terminating chunk. */
  totalMs: number;
  completionTokens: number;
}

export interface StreamRequest {
  baseUrl: string;
  apiKey: string;
  sandboxKey: string;
  model: string;
  prompt: string;
  maxTokens: number;
  signal: AbortSignal;
}

/** Streams one chat completion to completion; throws ApiError on failure. */
export async function streamChatCompletion(
  req: StreamRequest,
  callbacks: StreamCallbacks,
): Promise<StreamResult> {
  const started = performance.now();
  let ttftMs = 0;
  let completionTokens = 0;

  const body = {
    model: req.model,
    messages: [{ role: 'user', content: req.prompt }],
    max_tokens: req.maxTokens,
    stream: true,
    stream_options: { include_usage: true },
  };

  const response = await fetch(`${req.baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${req.apiKey}`,
      'X-Sandbox-Key': req.sandboxKey,
    },
    body: JSON.stringify(body),
    signal: req.signal,
  }).catch((err: Error) => {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(0, 'network_error', 'Could not reach the gateway.', null);
  });

  if (!response.ok) {
    throw await decodeError(response);
  }
  if (!response.body) {
    throw new ApiError(0, 'network_error', 'The gateway returned an empty stream.', null);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let sawDone = false;

  // Feed each complete SSE frame to the parser; buffered tails carry over
  // between reads.
  const consume = (text: string) => {
    for (const frame of text.split('\n')) {
      const line = frame.trimStart();
      if (!line.startsWith('data:')) {
        continue;
      }
      const payload = line.slice(5).trim();
      if (!payload) {
        continue;
      }
      if (payload === '[DONE]') {
        sawDone = true;
        continue;
      }
      let chunk: StreamChunk;
      try {
        chunk = JSON.parse(payload) as StreamChunk;
      } catch {
        continue; // frames we do not understand cannot carry tokens
      }
      if (chunk.usage) {
        completionTokens = chunk.usage.completion_tokens;
        callbacks.onUsage(chunk.usage);
      }
      for (const choice of chunk.choices) {
        const text = choice.delta?.content;
        if (text) {
          if (!ttftMs) {
            ttftMs = performance.now() - started;
            callbacks.onFirstToken();
          }
          callbacks.onContent(text);
        }
      }
    }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split('\n');
    // Keep the possibly-incomplete last line in the buffer.
    buffer = frames.pop() ?? '';
    consume(frames.join('\n'));
  }
  if (buffer) {
    consume(buffer);
  }

  if (!sawDone) {
    throw new ApiError(0, 'stream_interrupted', 'The response stream ended early.', null);
  }
  return { ttftMs, totalMs: performance.now() - started, completionTokens };
}

/** Type guard for the gateway's error envelope (used by the playground). */
export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as ApiErrorBody).error?.code === 'string'
  );
}
