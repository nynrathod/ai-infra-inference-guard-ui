/**
 * Playground: send one chat completion through the real gateway chain with
 * a chosen demo key, stream it in the browser, and read the honest numbers
 * (TTFT measured client-side, total time, token usage) off the response.
 * "Copy curl" reproduces the exact request, sandbox key included — the key
 * is the demo's whole access control, and it expires in 30 minutes.
 */
import { useMemo, useRef, useState } from 'react';
import { apiBaseUrl, defaultPrompt, playgroundMaxTokens } from '../config';
import { Layout } from '../components/layout/Layout';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { useToast } from '../components/ui/Toast';
import { ApiError } from '../lib/http';
import { errorGuidance, formatDuration } from '../lib/format';
import { streamChatCompletion } from '../lib/sse';
import { useApp } from '../store/AppStore';

/** The design's third key option: prove the 401 state. */
const wrongKey = 'wrong-key';

interface ResponseState {
  content: string;
  status: number | null;
  ttftMs: number | null;
  totalMs: number | null;
  tokens: number | null;
  streaming: boolean;
}

const emptyResponse: ResponseState = {
  content: '',
  status: null,
  ttftMs: null,
  totalMs: null,
  tokens: null,
  streaming: false,
};

export function PlaygroundPage() {
  const { state } = useApp();
  const { toast } = useToast();

  const demoKeys = state.overview?.demo.keys ?? [];
  const model = state.overview?.demo.model ?? 'simulated model';

  const [selectedKey, setSelectedKey] = useState<string>('');
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [response, setResponse] = useState<ResponseState>(emptyResponse);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [sending, setSending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Default to the first demo key once the snapshot arrives.
  const effectiveKey = selectedKey || demoKeys[0]?.key || '';

  const curlCommand = useMemo(() => {
    const key = selectedKey || demoKeys[0]?.key || '<demo-api-key>';
    const sandbox = state.session?.token ?? '<sandbox-key>';
    return [
      `curl -N ${apiBaseUrl}/v1/chat/completions \\`,
      `  -H 'Content-Type: application/json' \\`,
      `  -H 'Authorization: Bearer ${key}' \\`,
      `  -H 'X-Sandbox-Key: ${sandbox}' \\`,
      `  -d '{"model":"${model}","messages":[{"role":"user","content":"${prompt.replaceAll("'", "\\'")}"}],"max_tokens":${playgroundMaxTokens},"stream":true,"stream_options":{"include_usage":true}}'`,
    ].join('\n');
  }, [selectedKey, demoKeys, state.session, model, prompt]);

  const send = async () => {
    if (!state.session || !effectiveKey || prompt.trim() === '' || sending) {
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setSending(true);
    setResponse({ ...emptyResponse, streaming: true });

    const appendContent = (text: string) =>
      setResponse((current) => ({ ...current, content: current.content + text }));

    try {
      const result = await streamChatCompletion(
        {
          baseUrl: apiBaseUrl,
          apiKey: effectiveKey,
          sandboxKey: state.session.token,
          model,
          prompt,
          maxTokens: playgroundMaxTokens,
          signal: controller.signal,
        },
        {
          onFirstToken: () => setResponse((current) => ({ ...current, status: 200 })),
          onContent: appendContent,
          onUsage: (usage) =>
            setResponse((current) => ({
              ...current,
              tokens: usage.completion_tokens,
            })),
        },
      );
      setResponse((current) => ({
        ...current,
        streaming: false,
        ttftMs: result.ttftMs,
        totalMs: result.totalMs,
        tokens: result.completionTokens || current.tokens,
      }));
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setResponse((current) => ({ ...current, streaming: false }));
      } else if (err instanceof ApiError) {
        setResponse(emptyResponse);
        setError({ code: err.code, message: err.message });
      } else {
        setResponse(emptyResponse);
        setError({ code: 'unknown', message: (err as Error).message });
      }
    } finally {
      setSending(false);
    }
  };

  const copyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlCommand);
      toast('Copied');
    } catch {
      toast('Clipboard unavailable — select the command instead.');
    }
  };

  const disabled = !state.session || sending;

  return (
    <Layout variant="playground">
      <section className="grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
        <Card className="gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <strong className="text-fg">Request</strong>
            <span className="text-xs text-mut">
              model <span className="font-mono text-fg">{model}</span>
            </span>
          </div>
          <Select value={effectiveKey} onValueChange={setSelectedKey}>
            <SelectTrigger label="API key" id="key">
              <SelectValue placeholder="Waiting for the sandbox…" />
            </SelectTrigger>
            <SelectContent>
              {demoKeys.map((entry) => (
                <SelectItem key={entry.key} value={entry.key}>
                  {entry.key} · {entry.tenant}
                </SelectItem>
              ))}
              <SelectItem value={wrongKey}>{wrongKey} · 401 demo</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            label="Prompt"
            id="prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" working={sending} onClick={() => void send()} disabled={disabled}>
              {sending ? 'Sending…' : 'Send request'}
            </Button>
            <Button onClick={() => void copyCurl()}>Copy curl</Button>
          </div>
          {!state.session ? (
            <p className="text-sm text-mut">Waiting for a sandbox key…</p>
          ) : null}
        </Card>

        <Card className="gap-3">
          <strong className="text-fg">Response</strong>

          {error ? (
            <Alert tone="bad" title={error.message}>
              {errorGuidance(error.code)}
            </Alert>
          ) : null}

          {response.status !== null || response.streaming ? (
            <>
              <div className="flex flex-wrap gap-2 font-mono text-xs font-medium">
                {response.status === 200 ? (
                  <Badge tone="ok" mono>
                    200 OK
                  </Badge>
                ) : (
                  <span className="rounded-full border border-line px-2.5 py-0.5 text-fg">…</span>
                )}
                {response.ttftMs !== null ? (
                  <Badge mono>TTFT {formatDuration(response.ttftMs)}</Badge>
                ) : null}
                {response.totalMs !== null ? (
                  <Badge mono>total {formatDuration(response.totalMs)}</Badge>
                ) : null}
                {response.tokens !== null ? (
                  <Badge mono>{response.tokens} tokens</Badge>
                ) : null}
              </div>
              <p className="m-0 text-[15px] leading-[1.7] text-fg">
                {response.content}
                {response.streaming ? <span className="caret">▍</span> : null}
              </p>
            </>
          ) : (
            <p className="m-0 text-sm text-mut">
              Send a request to see the streamed answer, its time to first token and usage.
            </p>
          )}
        </Card>
      </section>
    </Layout>
  );
}
