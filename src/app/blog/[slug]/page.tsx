import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogDetailClient } from '@/components/blog/BlogDetailClient';
import { readCmsDbPublic } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cms = await readCmsDbPublic();
  const article = cms.articles.find((a) => a.slug === slug);
  if (!article) return { title: 'Article Not Found' };
  return {
    title: `${article.title} | ${cms.sitePresets.tnxproduction.brandWordmark}`,
    description: article.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cms = await readCmsDbPublic();
  const article = cms.articles.find((a) => a.slug === slug);
  if (!article) notFound();

  return <BlogDetailClient article={article} />;
}
