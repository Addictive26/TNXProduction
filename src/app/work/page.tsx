import type { Metadata } from 'next';
import { WorkShowcase } from '@/components/projects/WorkShowcase';
import { getActiveSiteConfig } from '@/data/siteConfig';

const siteConfig = getActiveSiteConfig();

export const metadata: Metadata = {
  title: `Work | ${siteConfig.siteTitle}`,
  description: 'Explore commercials, documentaries, music videos, architectural films, doctor profiles, F&B stories, and photography.',
};

export default function WorkPage() {
  return <WorkShowcase />;
}
