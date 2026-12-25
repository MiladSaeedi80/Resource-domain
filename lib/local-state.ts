export function readSavedIds(raw: string | null, validIds: readonly string[], allowCommunityIds = false): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const accepted = value.filter((id): id is string =>
      typeof id === 'string' && (validIds.includes(id) ||
        (allowCommunityIds && /^community-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))));
    return Array.from(new Set(accepted));
  } catch { return []; }
}
export function saveId(ids:readonly string[],id:string,validIds:readonly string[]):string[]{return validIds.includes(id)?[...new Set([...ids,id])]:[...ids];}
export function removeId(ids:readonly string[],id:string):string[]{return ids.filter(x=>x!==id);}
