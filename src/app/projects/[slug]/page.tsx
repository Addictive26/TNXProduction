import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectDetailClient } from '@/components/projects/ProjectDetailClient';
import { getProjectBySlug } from '@/data/projects';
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
  const project = getProjectBySlug(slug, cms.projects);
  if (!project) return { title: 'Project Not Found' };
  const wordmark = cms.sitePresets.tnxproduction.brandWordmark;
  return {
    title: `${project.title}${project.subtitle ? ` — ${project.subtitle}` : ''} | ${wordmark}`,
    description: project.about,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cms = await readCmsDbPublic();
  const project = getProjectBySlug(slug, cms.projects);
  if (!project) notFound();

  return <ProjectDetailClient project={project} />;
}
