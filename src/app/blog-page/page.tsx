import type { Metadata } from 'next';
import { BlogListingClient } from '@/components/blog/BlogListingClient';
import { getActiveSiteConfig } from '@/data/siteConfig';

const siteConfig = getActiveSiteConfig();

export const metadata: Metadata = {
  title: `Blog & Case Studies | ${siteConfig.siteTitle}`,
  description: 'Behind-the-scenes case studies, production guides, and studio stories.',
};

export default function BlogPage() {
  return <BlogListingClient />;
}
