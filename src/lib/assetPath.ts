import type { CmsPublicData, ProjectItem, SiteConfig } from '@/types/site';

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true';

/**
 * Resolves static asset and runtime CMS media URLs for both root ("") and
 * subpath deployments ("/TNXProduction" on GitHub Pages).
 */
export function assetUrl(url: string | undefined | null): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:|mailto:|tel:|#)/i.test(url)) return url;

  let normalized = url;
  if (IS_STATIC_EXPORT && normalized.startsWith('/api/media/')) {
    normalized = `/cms-media/${normalized.slice('/api/media/'.length)}`;
  }

  if (!BASE_PATH) return normalized;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) return normalized;
  if (normalized.startsWith('/')) return `${BASE_PATH}${normalized}`;
  return normalized;
}

/**
 * Formats an internal page anchor href with the active basePath and trailing slash
 * for middle-click / static host navigation.
 */
export function routeHref(href: string): string {
  if (!href) return href;
  if (/^(https?:|mailto:|tel:|#)/i.test(href)) return href;

  const [pathAndQuery, hash] = href.split('#');
  const [pathname, query] = pathAndQuery.split('?');
  let targetPath = pathname;

  if (IS_STATIC_EXPORT && targetPath !== '/' && !targetPath.endsWith('/')) {
    targetPath = `${targetPath}/`;
  }
  const withBase = BASE_PATH && targetPath.startsWith('/') && !targetPath.startsWith(`${BASE_PATH}/`) && targetPath !== BASE_PATH
    ? `${BASE_PATH}${targetPath}`
    : targetPath;

  return `${withBase}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

function prefixSiteConfig(cfg: SiteConfig): SiteConfig {
  return {
    ...cfg,
    showreelVideoMp4: assetUrl(cfg.showreelVideoMp4),
    showreelVideoWebm: assetUrl(cfg.showreelVideoWebm),
    showreelPoster: assetUrl(cfg.showreelPoster),
    partners: cfg.partners.map((p) => ({
      ...p,
      logoUrl: p.logoUrl ? assetUrl(p.logoUrl) : p.logoUrl,
    })),
  };
}

function prefixProject(p: ProjectItem): ProjectItem {
  return {
    ...p,
    localVideoMp4: p.localVideoMp4 ? assetUrl(p.localVideoMp4) : p.localVideoMp4,
    localVideoWebm: p.localVideoWebm ? assetUrl(p.localVideoWebm) : p.localVideoWebm,
    posterUrl: assetUrl(p.posterUrl),
  };
}

/**
 * Applies subpath and static-export URL resolution across all public CMS collections.
 */
export function prefixCmsPublicData(pub: CmsPublicData): CmsPublicData {
  if (!BASE_PATH && !IS_STATIC_EXPORT) return pub;

  return {
    ...pub,
    sitePresets: {
      handplayed: prefixSiteConfig(pub.sitePresets.handplayed),
      tnxproduction: prefixSiteConfig(pub.sitePresets.tnxproduction),
    },
    projects: pub.projects.map(prefixProject),
    servicePhases: pub.servicePhases.map((s) => ({
      ...s,
      imageUrl: assetUrl(s.imageUrl),
      tnxImageUrl: s.tnxImageUrl ? assetUrl(s.tnxImageUrl) : s.tnxImageUrl,
    })),
    crewMembers: {
      handplayed: pub.crewMembers.handplayed.map((m) => ({
        ...m,
        portraitUrl: assetUrl(m.portraitUrl),
      })),
      tnxproduction: pub.crewMembers.tnxproduction.map((m) => ({
        ...m,
        portraitUrl: assetUrl(m.portraitUrl),
      })),
    },
    articles: pub.articles.map((a) => ({
      ...a,
      imageUrl: assetUrl(a.imageUrl),
    })),
  };
}
