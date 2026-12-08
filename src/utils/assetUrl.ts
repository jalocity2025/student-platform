export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${normalizedBase}${normalizedPath}`;
}

/** Resolve a path stored in Firebase to either a remote image URL or a GitHub Pages asset URL. */
export function resolveAssetUrl(value: string): string {
  const path = value.trim();
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (path.startsWith(normalizedBase)) return path;
  return assetUrl(path);
}
