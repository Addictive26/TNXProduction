import type { NextConfig } from 'next';

const isGhPages = process.env.GITHUB_PAGES === 'true';

const SHARED_TRACE_EXCLUDES = [
  './Antigravity-Environment-Verification/**/*',
  './Antigravity-Maintenance-Scripts/**/*',
  './Antigravity-Logs/**/*',
  './research/**/*',
  './tests/**/*',
  './out/**/*',
  './.gh-pages-stage/**/*',
  './Black svg/**/*',
  './White svg/**/*',
  './public/**/*',
  './data/uploads/**/*',
  './tnxproduction.pdf',
];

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
    : {
        outputFileTracingExcludes: {
          '/*': SHARED_TRACE_EXCLUDES,
          'next-server': SHARED_TRACE_EXCLUDES,
        },
        outputFileTracingIncludes: {
          '/*': ['./data/cms-store.json'],
          '/api/media/[...path]': ['./data/uploads/**/*'],
          '/api/admin/media': ['./public/videos/**/*', './public/posters/**/*', './public/images/**/*'],
          '/admin': ['./public/videos/**/*', './public/posters/**/*', './public/images/**/*'],
        },
      }),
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
