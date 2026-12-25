export const suggestionCategories = ['Icons', 'Colors', 'Inspiration'] as const;
export type SuggestionCategory = (typeof suggestionCategories)[number];

export type ResourceAnalysis = {
  canonicalUrl: string;
  resourceName: string;
  category: SuggestionCategory;
  reason: string;
  pageTitle: string;
  description: string;
};

const MAX_URL_LENGTH = 2048;
const MAX_TEXT_LENGTH = 500;

function compact(value: string, max = MAX_TEXT_LENGTH) {
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

function decodeEntities(value: string) {
  const codePoint = (value: string, radix: number) => {
    const number = parseInt(value, radix);
    return number >= 0 && number <= 0x10ffff ? String.fromCodePoint(number) : '';
  };
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, code: string) => codePoint(code, 10))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => codePoint(code, 16));
}

function stripMarkup(value: string) {
  return compact(decodeEntities(value.replace(/<[^>]*>/g, ' ')));
}

export function validateSuggestionUrl(value: string) {
  if (!value || value.length > MAX_URL_LENGTH || Array.from(value).some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127 || character === '\\')) return { ok: false as const, error: 'Enter a complete public URL.' };
  let parsed: URL;
  try { parsed = new URL(value.trim()); } catch { return { ok: false as const, error: 'Enter a complete HTTPS URL.' }; }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return { ok: false as const, error: 'Use a public HTTPS URL without login details.' };
  if (parsed.port) return { ok: false as const, error: 'Use a standard public web port.' };
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  const labels = host.split('.');
  if (host.startsWith('[') || labels.length < 2 || labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) || !/^[a-z]{2,63}$/.test(labels.at(-1) ?? '') || /\.(?:localhost|local|internal|intranet|lan|home|test|invalid|example|onion|arpa)$/.test(host) || labels.some(label => label.startsWith('xn--'))) return { ok: false as const, error: 'This address is not a public website.' };
  if (/(?:^|\/)(?:login|log-in|signin|sign-in|oauth|authorize|callback|admin|private)(?:\/|$)/i.test(parsed.pathname)) return { ok: false as const, error: 'Use a public resource page, not an account or private link.' };
  for (const key of parsed.searchParams.keys()) if (/(?:^|[_-])(token|secret|password|passwd|api[_-]?key|session|auth|access[_-]?key)(?:$|[_-])/i.test(key)) return { ok: false as const, error: 'Remove private access details from this link.' };
  parsed.hostname = host;
  parsed.hash = '';
  for (const key of Array.from(parsed.searchParams.keys())) if (/^(utm_|fbclid$|gclid$|mc_)/i.test(key)) parsed.searchParams.delete(key);
  parsed.searchParams.sort();
  parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  const canonical = new URL(parsed.toString());
  canonical.hostname = host.replace(/^www\./, '');
  return { ok: true as const, url: parsed, canonicalUrl: canonical.toString() };
}

function metaContent(html: string, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tag = new RegExp(`<meta\\b[^>]*(?:name|property)=["']${escaped}["'][^>]*>`, 'i').exec(html)?.[0];
  if (!tag) return '';
  return compact((/content=["']([^"']*)["']/i.exec(tag)?.[1] ?? ''), 320);
}

function titleFromHtml(html: string) {
  const openGraph = metaContent(html, 'og:title') || metaContent(html, 'twitter:title');
  if (openGraph) return openGraph;
  return stripMarkup(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '');
}

function chooseCategory(input: string): SuggestionCategory {
  const source = input.toLowerCase();
  const scores: Record<SuggestionCategory, number> = {
    Icons: (source.match(/\b(icon|icons|svg|glyph|lucide|heroicons|phosphor|tabler)\b/g) ?? []).length,
    Colors: (source.match(/\b(color|colours|palette|gradient|hue|contrast|colour)\b/g) ?? []).length,
    Inspiration: (source.match(/\b(inspiration|gallery|showcase|landing page|website|ui kit|interface|design reference)\b/g) ?? []).length,
  };
  const best = Object.entries(scores).sort(([, a], [, b]) => b - a)[0];
  return best && best[1] > 0 ? best[0] as SuggestionCategory : 'Inspiration';
}

function resourceName(title: string, host: string) {
  const clean = compact(title, 120).replace(/\s+[|–—-]\s+[^|–—-]{2,}$/u, '').trim();
  if (clean && clean.length > 1) return clean;
  return host.replace(/^www\./, '').split('.')[0].replace(/[-_]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}

export function analyzeHtml(url: string, html: string): ResourceAnalysis {
  const valid = validateSuggestionUrl(url);
  if (!valid.ok) throw new Error(valid.error);
  const title = titleFromHtml(html);
  const description = metaContent(html, 'description') || metaContent(html, 'og:description') || '';
  if (!title || /\b(?:access denied|just a moment|checking your browser|verify you are human|page not found|404 not found|sign in|log in|login required|security verification)\b/i.test(title) || /<meta\b[^>]*http-equiv\s*=\s*["']?refresh\b/i.test(html)) throw new Error('This page could not be verified as a working public resource.');
  const headings = stripMarkup((html.match(/<h[12]\b[^>]*>[\s\S]*?<\/h[12]>/gi) ?? []).slice(0, 3).join(' '));
  const primary = `${title} ${description} ${headings}`.toLowerCase();
  const bodyMarkup = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(html)?.[1] ?? html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '').replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '');
  const body = compact(decodeEntities(bodyMarkup.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<[^>]*>/g, ' ')), 2000).toLowerCase();
  const topic = /\b(?:icons?|svg|glyphs?|color palettes?|colour palettes?|gradients?|ui|ux|interfaces?|websites?|landing pages?|web design|digital design|design tools?|design systems?|product design|digital products?|software|developers?|programming|coding|code editor|api|framework|technology|technologies|tech tools?|information technology|computer science|cybersecurity|cloud computing|data science|machine learning|artificial intelligence|online courses?|tutorials?|e-?learning|education(?:al)?|learning platform|typography tools?|figma|react|javascript|typescript)\b/i;
  const digitalDesignCommunity = /\bdesigners?\b/i.test(primary) && /\b(?:web|digital|ui|ux|product|software|apps?)\b/i.test(body);
  if ((!topic.test(primary) && !digitalDesignCommunity) || body.length < 20 || !topic.test(body)) throw new Error('This page does not clearly relate to education, technology, IT, or digital product design.');
  const category = chooseCategory(`${title} ${description} ${valid.url.hostname}`);
  const name = resourceName(title, valid.url.hostname);
  const context = compact(description, 180);
  const categoryLabel = category === 'Icons' ? 'an icon' : category === 'Colors' ? 'a color' : 'an inspiration';
  const reason = context
    ? `${context.replace(/[.!?]+$/, '')}.`.slice(0, 500)
    : `${name} is ${categoryLabel} resource that can help product teams move from exploration to a usable design decision.`;
  return { canonicalUrl: valid.canonicalUrl, resourceName: name, category, reason, pageTitle: title, description: context };
}

export function normalizeSuggestionText(value: unknown, max: number) {
  return typeof value === 'string' ? compact(value, max) : '';
}

export function isSuggestionCategory(value: unknown): value is SuggestionCategory {
  return typeof value === 'string' && suggestionCategories.includes(value as SuggestionCategory);
}
