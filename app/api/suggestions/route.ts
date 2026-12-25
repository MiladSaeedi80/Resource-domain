import { canonicalUrl, resources } from '@/lib/catalog';
import { isSuggestionCategory, normalizeSuggestionText, validateSuggestionUrl } from '@/lib/suggestion-analysis';
import { inspectSuggestionUrl, readSuggestionPayload, SuggestionInspectionError } from '@/lib/suggestion-inspection';
import { allowSuggestionAttempt, submitterId, suggestionDatabase } from '@/lib/suggestion-server';
import { resourceFromPublishedSuggestion } from '@/lib/community-resource';

export async function POST(request: Request) {
  try {
    const limited = await allowSuggestionAttempt(request, 'submit');
    if (!limited.ok) return Response.json({ error: 'You have reached today’s submission limit. Please try again later.' }, { status: 429, headers: { 'Retry-After': String(limited.retryAfterSeconds) } });
    const payload = await readSuggestionPayload(request);
    const url = typeof payload.url === 'string' ? payload.url : '';
    const valid = validateSuggestionUrl(url);
    if (!valid.ok) return Response.json({ error: valid.error }, { status: 400 });
    const resourceName = normalizeSuggestionText(payload.resourceName, 120);
    const category = payload.category;
    const reason = normalizeSuggestionText(payload.reason, 500);
    if (resourceName.length < 2 || !isSuggestionCategory(category) || reason.length < 12) return Response.json({ error: 'Review the suggested details before submitting.' }, { status: 400 });
    const canonical = valid.canonicalUrl;
    if (resources.some(resource => canonicalUrl(resource.url) === canonical)) return Response.json({ error: 'This resource is already in the catalog.' }, { status: 409 });
    const db = suggestionDatabase();
    const duplicate = await db.prepare('SELECT id FROM suggestions WHERE canonical_url = ?').bind(canonical).first<{ id: string }>();
    if (duplicate) return Response.json({ error: 'This resource has already been submitted for review.' }, { status: 409 });
    // Every publish request is independently inspected, even if it skips the preview API.
    const inspection = await inspectSuggestionUrl(valid.url.toString());
    const pageTitle = inspection.pageTitle;
    const pageDescription = inspection.description;
    const id = crypto.randomUUID();
    const createdAt = Date.now();
    await db.prepare('INSERT INTO suggestions (id, canonical_url, source_url, resource_name, category, reason, page_title, page_description, status, submitted_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, canonical, valid.url.toString(), resourceName, category, reason, pageTitle, pageDescription, 'approved', submitterId(request), createdAt)
      .run();
    return Response.json({ id, status: 'published', resource: resourceFromPublishedSuggestion({id,sourceUrl:valid.url.toString(),resourceName,category,reason,createdAt}), message: 'Your resource is now live in the library.' }, { status: 201 });
  } catch (error) {
    if (error instanceof SuggestionInspectionError) return Response.json({ error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store' } });
    const message = error instanceof Error ? error.message : '';
    if (/unique constraint/i.test(message)) return Response.json({ error: 'This resource has already been submitted for review.' }, { status: 409 });
    console.error('Suggestion submission failed', error);
    return Response.json({ error: 'We could not save your suggestion. Please try again.' }, { status: 500 });
  }
}
