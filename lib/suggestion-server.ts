import { env } from 'cloudflare:workers';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export function suggestionDatabase() {
  if (!env.DB) throw new Error('The submission database is not available yet. Please try again shortly.');
  return env.DB;
}

async function subjectKey(request: Request, action: string) {
  const subject = request.headers.get('oai-authenticated-user-id') || request.headers.get('cf-connecting-ip') || 'anonymous';
  const bytes = new TextEncoder().encode(`${action}:${subject}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return `${action}:${Array.from(new Uint8Array(digest)).map(value => value.toString(16).padStart(2, '0')).join('')}`;
}

export async function allowSuggestionAttempt(request: Request, action: 'analyze' | 'submit') {
  const db = suggestionDatabase();
  const key = await subjectKey(request, action);
  const period = action === 'analyze' ? HOUR : DAY;
  const limit = action === 'analyze' ? 12 : 6;
  const now = Date.now();
  const updated = await db.prepare(`INSERT INTO suggestion_rate_limits (rate_key, window_started_at, attempt_count)
    VALUES (?, ?, 1)
    ON CONFLICT(rate_key) DO UPDATE SET
      attempt_count = CASE WHEN ? - window_started_at >= ? THEN 1 ELSE attempt_count + 1 END,
      window_started_at = CASE WHEN ? - window_started_at >= ? THEN excluded.window_started_at ELSE window_started_at END
    RETURNING window_started_at, attempt_count`)
    .bind(key, now, now, period, now, period)
    .first<{ window_started_at: number; attempt_count: number }>();
  if (!updated) throw new Error('Could not enforce the submission rate limit.');
  if (updated.attempt_count > limit) return { ok: false as const, retryAfterSeconds: Math.max(1, Math.ceil((period - (now - updated.window_started_at)) / 1000)) };
  return { ok: true as const };
}

export function submitterId(request: Request) {
  return request.headers.get('oai-authenticated-user-id') || null;
}

