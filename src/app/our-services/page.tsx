import type { Metadata } from 'next';
import { ServicesShowcase } from '@/components/services/ServicesShowcase';
import { getActiveSiteConfig } from '@/data/siteConfig';

const siteConfig = getActiveSiteConfig();

export const metadata: Metadata = {
  title: `Services | ${siteConfig.siteTitle}`,
  description: 'Creative direction, pre-production, full production service, photography, and in-house post-production.',
};

export default function OurServicesPage() {
  return <ServicesShowcase />;
}
