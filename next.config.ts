import type { NextConfig } from 'next';

const isGhPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  ...(isGhPages
    ? {
        output: 'export',
        trailingSlash: true,
        basePath: '/TNXProduction',
        env: {
          NEXT_PUBLIC_BASE_PATH: '/TNXProduction',
          NEXT_PUBLIC_STATIC_EXPORT: 'true',
        },
      }
    : {}),
  images: {
    unoptimized: true,
  },
  ...(isGhPages
    ? {}
    : {
        async redirects() {
          return [];
        },
      }),
};

export default nextConfig;
