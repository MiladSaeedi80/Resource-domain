import { inspectSuggestionUrl, readSuggestionPayload, SuggestionInspectionError } from '@/lib/suggestion-inspection';
import { allowSuggestionAttempt } from '@/lib/suggestion-server';

export async function POST(request: Request) {
  try {
    const limited = await allowSuggestionAttempt(request, 'analyze');
    if (!limited.ok) return Response.json({ error: 'Too many link checks. Please wait a few minutes and try again.' }, { status: 429, headers: { 'Retry-After': String(limited.retryAfterSeconds) } });
    const payload = await readSuggestionPayload(request);
    const analysis = await inspectSuggestionUrl(typeof payload.url === 'string' ? payload.url : '');
    return Response.json({ analysis }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof SuggestionInspectionError) return Response.json({ error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store' } });
    console.error('Suggestion analysis failed', error);
    return Response.json({ error: 'We could not analyze this link. Please try again.' }, { status: 500 });
  }
}
