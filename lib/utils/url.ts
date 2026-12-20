export function isSafeHttpUrl(url: string | undefined | null): boolean {
  if (!url || !url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeImageRef(url: string | undefined | null): boolean {
  if (!url || !url.trim()) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.includes("..")) return false;
    return trimmed.startsWith("/images/") || trimmed.startsWith("/assets/");
  }
  return isSafeHttpUrl(trimmed);
}
