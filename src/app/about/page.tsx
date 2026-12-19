import type { Metadata } from 'next';
import { AboutShowcase } from '@/components/about/AboutShowcase';
import { getActiveSiteConfig } from '@/data/siteConfig';

const siteConfig = getActiveSiteConfig();

export const metadata: Metadata = {
  title: `About | ${siteConfig.siteTitle}`,
  description: 'Meet the directors, producers, post-production artists, and creative team behind the studio.',
};

export default function AboutPage() {
  return <AboutShowcase />;
}
