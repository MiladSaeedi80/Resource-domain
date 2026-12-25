import { analyzeHtml, validateSuggestionUrl, type ResourceAnalysis } from './suggestion-analysis.ts';

export class SuggestionInspectionError extends Error {
  readonly status: number;
  constructor(message: string, status = 422) { super(message); this.status = status; }
}

const MAX_PAGE_BYTES = 512 * 1024;
const MAX_REQUEST_BYTES = 16 * 1024;

async function readLimitedBody(response: Response, signal: AbortSignal) {
  const declared = Number(response.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > MAX_PAGE_BYTES) {
    void response.body?.cancel().catch(() => undefined);
    throw new SuggestionInspectionError('This page is too large to analyze safely.');
  }
  if (!response.body) throw new SuggestionInspectionError('This page has no readable content.');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let finished = false;
  try {
    while (true) {
      const read = reader.read();
      const result = await new Promise<ReadableStreamReadResult<Uint8Array>>((resolve, reject) => {
        const aborted = () => reject(new SuggestionInspectionError('This page took too long to analyze.'));
        if (signal.aborted) { aborted(); return; }
        signal.addEventListener('abort', aborted, { once: true });
        read.then(
          value => { signal.removeEventListener('abort', aborted); resolve(value); },
          error => { signal.removeEventListener('abort', aborted); reject(error); },
        );
      });
      if (result.done) { finished = true; break; }
      total += result.value.byteLength;
      if (total > MAX_PAGE_BYTES) throw new SuggestionInspectionError('This page is too large to analyze safely.');
      chunks.push(result.value);
    }
  } finally {
    if (!finished) void reader.cancel().catch(() => undefined);
  }
  const bytes = new Uint8Array(total);
  let position = 0;
  for (const chunk of chunks) { bytes.set(chunk, position); position += chunk.byteLength; }
  return new TextDecoder().decode(bytes);
}

export async function inspectSuggestionUrl(value: string, fetcher: typeof fetch = fetch): Promise<ResourceAnalysis> {
  const valid = validateSuggestionUrl(value);
  if (!valid.ok) throw new SuggestionInspectionError(valid.error, 400);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetcher(valid.url, {
      method: 'GET', redirect: 'manual', signal: controller.signal,
      headers: { Accept: 'text/html,application/xhtml+xml' },
    });
    if (response.status >= 300 && response.status < 400) throw new SuggestionInspectionError('Use the destination URL directly, not a redirect link.', 400);
    if (response.status !== 200) throw new SuggestionInspectionError('We could not reach a working public page at this link.');
    if (!/^(?:text\/html|application\/xhtml\+xml)(?:\s*;|\s*$)/i.test(response.headers.get('content-type') ?? '')) throw new SuggestionInspectionError('This link does not point to a web page we can analyze.');
    const html = await readLimitedBody(response, controller.signal);
    try { return analyzeHtml(valid.canonicalUrl, html); }
    catch (error) { throw new SuggestionInspectionError(error instanceof Error ? error.message : 'This page could not be verified.'); }
  } catch (error) {
    if (error instanceof SuggestionInspectionError) throw error;
    if (controller.signal.aborted) throw new SuggestionInspectionError('This page took too long to analyze.');
    throw new SuggestionInspectionError('We could not safely reach this page. Check the URL and try again.');
  } finally {
    clearTimeout(timeout);
  }
}

export async function readSuggestionPayload(request: Request): Promise<Record<string, unknown>> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > MAX_REQUEST_BYTES) throw new SuggestionInspectionError('The submission is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new SuggestionInspectionError('Enter a resource link.', 400);
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const result = await reader.read();
    if (result.done) break;
    total += result.value.byteLength;
    if (total > MAX_REQUEST_BYTES) { void reader.cancel().catch(() => undefined); throw new SuggestionInspectionError('The submission is too large.', 413); }
    chunks.push(result.value);
  }
  const bytes = new Uint8Array(total);
  let position = 0;
  for (const chunk of chunks) { bytes.set(chunk, position); position += chunk.byteLength; }
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid payload');
    return parsed as Record<string, unknown>;
  } catch { throw new SuggestionInspectionError('Send a valid resource link and details.', 400); }
}
