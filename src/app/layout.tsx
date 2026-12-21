import type { Metadata } from 'next';
import React from 'react';
import { CustomCursor } from '@/components/cursor/CustomCursor';
import { CookieBanner } from '@/components/footer/CookieBanner';
import { VideoModal } from '@/components/media/VideoModal';
import { FullscreenMenu } from '@/components/navigation/FullscreenMenu';
import { Header } from '@/components/navigation/Header';
import { SiteProvider } from '@/components/providers/SiteProvider';
import { PageTransitionOverlay } from '@/components/transitions/PageTransitionOverlay';
import { readCmsDbPublic } from '@/lib/cmsStore';
import { assetUrl } from '@/lib/assetPath';
import '@/styles/globals.scss';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cms = await readCmsDbPublic();
  const cfg = cms.sitePresets.tnxproduction;
  return {
    title: cfg.siteTitle,
    description: cfg.siteDescription,
    openGraph: {
      title: cfg.siteTitle,
      description: cfg.siteDescription,
      type: 'website',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialCms = await readCmsDbPublic();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href={assetUrl('/fonts/satoshi-400.woff2')}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href={assetUrl('/fonts/cormorant-300-latin.woff2')}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteProvider initialCms={initialCms}>
          <div id="content">
            <Header />
            <FullscreenMenu />
            <CustomCursor />
            <PageTransitionOverlay />
            <VideoModal />
            <main id="main-content" tabIndex={-1}>
              {children}
            </main>
            <CookieBanner />
          </div>
        </SiteProvider>
      </body>
    </html>
  );
}
