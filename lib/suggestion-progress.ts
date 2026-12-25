export function getFlameProgress(input: string): number {
  const value = input.trim();
  if (!value) return 0;

  const beforePath = value.replace(/^https?:\/\//i, '').split(/[/?#]/, 1)[0].replace(/^www\./i, '');
  const suffix = beforePath.slice(beforePath.lastIndexOf('.') + 1);
  const hasDot = beforePath.includes('.');
  const typingProgress = Math.min(76, Math.round((value.length / 17) * 76));

  if (!hasDot || !suffix) return typingProgress;
  const domainProgress = Math.max(typingProgress, 76 + Math.round((Math.min(suffix.length, 3) / 3) * 19));
  const hasPath = value.replace(/^https?:\/\//i, '').slice(beforePath.length).replace(/^\//, '').length > 0;
  return hasPath ? 100 : Math.min(95, domainProgress);
}
