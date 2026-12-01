export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,}$/.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        return /^[a-zA-Z0-9_-]{6,}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isYouTubeChannelUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host !== 'youtube.com' && host !== 'm.youtube.com') return false;

    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length === 0) return false;

    if (parts[0].startsWith('@')) return true;
    if (['channel', 'c', 'user'].includes(parts[0]) && Boolean(parts[1])) return true;
  } catch {
    return false;
  }

  return false;
}

export function normalizeYouTubeLink(url: string): {
  videoId: string | null;
  channelUrl: string | null;
  isValid: boolean;
} {
  const trimmed = url.trim();
  if (!trimmed) {
    return { videoId: null, channelUrl: null, isValid: true };
  }

  const videoId = extractYouTubeId(trimmed);
  if (videoId) {
    return { videoId, channelUrl: null, isValid: true };
  }

  if (isYouTubeChannelUrl(trimmed)) {
    return { videoId: null, channelUrl: trimmed, isValid: true };
  }

  return { videoId: null, channelUrl: null, isValid: false };
}