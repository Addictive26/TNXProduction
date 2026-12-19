import type { MetadataRoute } from 'next';
import { readCmsDbPublic } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'http://127.0.0.1:3000';
  const cms = await readCmsDbPublic();
  const staticRoutes = ['/home', '/work', '/our-services', '/about', '/blog-page', '/get-an-offer'].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
    })
  );

  const projectRoutes = cms.projects.map((p) => ({
    url: `${baseUrl}/projects/${p.slug}`,
    lastModified: new Date(),
  }));

  const articleRoutes = cms.articles.map((a) => ({
    url: `${baseUrl}/blog/${a.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...projectRoutes, ...articleRoutes];
}
