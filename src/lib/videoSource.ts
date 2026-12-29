import { assetUrl } from '@/lib/assetPath';

export interface VideoEmbedOptions {
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  enableJsApi?: boolean;
}

export type ResolvedVideoSource =
  | {
      kind: 'youtube';
      id: string;
      thumbnailUrl: string;
      getEmbedUrl: (opts?: VideoEmbedOptions) => string;
    }
  | {
      kind: 'vimeo';
      id: string;
      getEmbedUrl: (opts?: VideoEmbedOptions) => string;
    }
  | {
      kind: 'iframe';
      url: string;
    }
  | {
      kind: 'native';
      mp4: string;
      webm: string;
    }
  | {
      kind: 'none';
    };

export function parseYouTubeId(input: string | undefined | null): string | null {
  if (!input) return null;
  const raw = input.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) return vParam;
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
        const id = parts[1];
        return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
      }
    }
  } catch {
    // Fallback regex for slightly malformed strings
    const match = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,20})/i);
    if (match) return match[1];
  }
  return null;
}

export function parseVimeoId(input: string | undefined | null): string | null {
  if (!input) return null;
  const raw = input.trim();
  if (!raw) return null;
  if (/^\d{5,15}$/.test(raw)) return raw;
  const match = raw.match(/(?:player\.)?vimeo\.com\/(?:video\/)?(\d{5,15})/i);
  return match ? match[1] : null;
}

export function parseGoogleDrivePreviewUrl(input: string | undefined | null): string | null {
  if (!input) return null;
  const raw = input.trim();
  const fileMatch = raw.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileMatch) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
  }
  const openMatch = raw.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (openMatch) {
    return `https://drive.google.com/file/d/${openMatch[1]}/preview`;
  }
  return null;
}

export function normalizeDirectVideoUrl(input: string | undefined | null): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';
  // Normalize Dropbox share link (?dl=0 -> ?raw=1) so HTML5 <video> streams directly
  if (/dropbox\.com\//i.test(trimmed)) {
    return trimmed.replace(/([?&])dl=0(&|$)/i, '$1raw=1$2');
  }
  return assetUrl(trimmed);
}

/**
 * Resolves the effective playback engine for any combination of local files,
 * uploaded CMS streams, direct video CDN URLs, YouTube URLs, Vimeo URLs/IDs, or Drive links.
 * Explicitly prioritizes links placed in `videoMp4` / `videoWebm` ahead of seed `vimeoId`.
 */
export function resolveVideoPlayback(
  videoMp4?: string | null,
  videoWebm?: string | null,
  vimeoId?: string | null
): ResolvedVideoSource {
  const candidates = [videoMp4?.trim(), videoWebm?.trim()].filter(Boolean) as string[];

  for (const cand of candidates) {
    const ytId = parseYouTubeId(cand);
    if (ytId) {
      return {
        kind: 'youtube',
        id: ytId,
        thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        getEmbedUrl: ({
          autoplay = false,
          muted = false,
          loop = false,
          controls = true,
          enableJsApi = true,
        } = {}) => {
          const params = new URLSearchParams({
            autoplay: autoplay ? '1' : '0',
            mute: muted ? '1' : '0',
            controls: controls ? '1' : '0',
            playsinline: '1',
            rel: '0',
            modestbranding: '1',
          });
          if (enableJsApi) {
            params.set('enablejsapi', '1');
          }
          if (loop) {
            params.set('loop', '1');
            params.set('playlist', ytId);
          }
          return `https://www.youtube-nocookie.com/embed/${ytId}?${params.toString()}`;
        },
      };
    }

    const vId = parseVimeoId(cand);
    if (vId) {
      return {
        kind: 'vimeo',
        id: vId,
        getEmbedUrl: ({
          autoplay = false,
          muted = false,
          loop = false,
          controls = true,
          enableJsApi = true,
        } = {}) => {
          const params = new URLSearchParams({
            autoplay: autoplay ? '1' : '0',
            muted: muted ? '1' : '0',
            loop: loop ? '1' : '0',
            controls: controls ? '1' : '0',
            dnt: '1',
          });
          if (!controls && autoplay) {
            params.set('background', '1');
          }
          if (enableJsApi) {
            params.set('api', '1');
          }
          return `https://player.vimeo.com/video/${vId}?${params.toString()}`;
        },
      };
    }

    const driveUrl = parseGoogleDrivePreviewUrl(cand);
    if (driveUrl) {
      return { kind: 'iframe', url: driveUrl };
    }
  }

  const mp4 = normalizeDirectVideoUrl(videoMp4);
  const webm = normalizeDirectVideoUrl(videoWebm);
  if (mp4 || webm) {
    return { kind: 'native', mp4, webm };
  }

  const fallbackVimeo = parseVimeoId(vimeoId);
  if (fallbackVimeo) {
    return {
      kind: 'vimeo',
      id: fallbackVimeo,
      getEmbedUrl: ({
        autoplay = false,
        muted = false,
        loop = false,
        controls = true,
        enableJsApi = true,
      } = {}) => {
        const params = new URLSearchParams({
          autoplay: autoplay ? '1' : '0',
          muted: muted ? '1' : '0',
          loop: loop ? '1' : '0',
          controls: controls ? '1' : '0',
          dnt: '1',
        });
        if (!controls && autoplay) {
          params.set('background', '1');
        }
        if (enableJsApi) {
          params.set('api', '1');
        }
        return `https://player.vimeo.com/video/${fallbackVimeo}?${params.toString()}`;
      },
    };
  }

  return { kind: 'none' };
}

/**
 * Returns unique external video origins required for `<link rel="preconnect">` hints.
 */
export function collectVideoPreconnectOrigins(
  items: Array<{ localVideoMp4?: string; localVideoWebm?: string; vimeoId?: string }>
): string[] {
  const origins = new Set<string>();
  for (const item of items) {
    const resolved = resolveVideoPlayback(item.localVideoMp4, item.localVideoWebm, item.vimeoId);
    if (resolved.kind === 'youtube') {
      origins.add('https://www.youtube-nocookie.com');
      origins.add('https://i.ytimg.com');
      origins.add('https://www.google.com');
    } else if (resolved.kind === 'vimeo') {
      origins.add('https://player.vimeo.com');
      origins.add('https://i.vimeocdn.com');
    } else if (resolved.kind === 'iframe') {
      origins.add('https://drive.google.com');
    } else if (resolved.kind === 'native') {
      for (const candidate of [resolved.mp4, resolved.webm]) {
        if (candidate && /^https?:\/\//i.test(candidate)) {
          try {
            origins.add(new URL(candidate).origin);
          } catch {
            // Skip invalid URLs
          }
        }
      }
    }
  }
  return Array.from(origins);
}

export function resolveProjectPosterUrl(
  posterUrl?: string | null,
  videoMp4?: string | null,
  videoWebm?: string | null
): string {
  const cleanPoster = posterUrl?.trim();
  if (cleanPoster) return assetUrl(cleanPoster);
  const ytId = parseYouTubeId(videoMp4) ?? parseYouTubeId(videoWebm);
  if (ytId) return `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
  return '';
}
