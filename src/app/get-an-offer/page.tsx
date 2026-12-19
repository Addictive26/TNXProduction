import type { Metadata } from 'next';
import { OfferWizard } from '@/components/forms/OfferWizard';
import { getActiveSiteConfig } from '@/data/siteConfig';

const siteConfig = getActiveSiteConfig();

export const metadata: Metadata = {
  title: `Get an offer | ${siteConfig.siteTitle}`,
  description: 'Start a commercial, documentary, music video, architectural, medical, F&B, or photography inquiry.',
};

export default function GetAnOfferPage() {
  return <OfferWizard />;
}
