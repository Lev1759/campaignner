export function normalizeOptionalHttpUrl(
  url: string | undefined | null
): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return trimmed;
  }

  // Allow bare domains such as example.com or www.example.ng/about
  if (!/\s/.test(trimmed) && /^[^./\s]+\.[^/\s]+/.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return trimmed;
}

export function isSafeHttpUrl(url: string | undefined | null): boolean {
  if (!url || !url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const hostname = parsed.hostname;
    if (!hostname) return false;
    return hostname === "localhost" || hostname.includes(".");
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
