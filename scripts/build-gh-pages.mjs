import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const STAGE = path.join(ROOT, '.gh-pages-stage');
const OUT_DIR = path.join(ROOT, 'out');
const BASE_PATH = '/TNXProduction';

function rmSafe(target) {
  fs.rmSync(target, { recursive: true, force: true });
}

function replaceText(filePath, mutator) {
  const original = fs.readFileSync(filePath, 'utf-8');
  const next = mutator(original);
  fs.writeFileSync(filePath, next, 'utf-8');
}

function main() {
  rmSafe(STAGE);
  rmSafe(OUT_DIR);
  fs.mkdirSync(STAGE, { recursive: true });

  try {
    for (const file of ['package.json', 'tsconfig.json', 'next.config.mjs']) {
      if (fs.existsSync(path.join(ROOT, file))) {
        fs.copyFileSync(path.join(ROOT, file), path.join(STAGE, file));
      }
    }

    fs.cpSync(path.join(ROOT, 'src'), path.join(STAGE, 'src'), { recursive: true });
    fs.cpSync(path.join(ROOT, 'public'), path.join(STAGE, 'public'), { recursive: true });

    // Remove API route handlers not compatible with static export
    rmSafe(path.join(STAGE, 'src', 'app', 'api'));

    // Copy persisted CMS JSON & uploaded media if present
    const dataSrc = path.join(ROOT, 'data');
    if (fs.existsSync(dataSrc)) {
      const stageData = path.join(STAGE, 'data');
      fs.mkdirSync(stageData, { recursive: true });
      const cmsStore = path.join(dataSrc, 'cms-store.json');
      if (fs.existsSync(cmsStore)) {
        fs.copyFileSync(cmsStore, path.join(stageData, 'cms-store.json'));
      }
      const uploadsSrc = path.join(dataSrc, 'uploads');
      if (fs.existsSync(uploadsSrc)) {
        fs.cpSync(uploadsSrc, path.join(STAGE, 'public', 'cms-media'), { recursive: true });
      }
    }

    // Junction/symlink node_modules so staging is instant and avoids duplicate disk usage
    fs.symlinkSync(
      path.join(ROOT, 'node_modules'),
      path.join(STAGE, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir'
    );

    // Transform force-dynamic segment configs for static export
    replaceText(path.join(STAGE, 'src', 'app', 'layout.tsx'), (src) =>
      src.replace("export const dynamic = 'force-dynamic';", "export const dynamic = 'force-static';")
    );

    replaceText(path.join(STAGE, 'src', 'app', 'sitemap.ts'), (src) =>
      src
        .replace("export const dynamic = 'force-dynamic';", "export const dynamic = 'force-static';")
        .replace('http://127.0.0.1:3000', `https://addictive26.github.io${BASE_PATH}`)
    );

    replaceText(path.join(STAGE, 'src', 'app', 'robots.ts'), (src) =>
      src.includes("export const dynamic")
        ? src
        : src.replace(
            "import type { MetadataRoute } from 'next';",
            "import type { MetadataRoute } from 'next';\n\nexport const dynamic = 'force-static';"
          )
    );

    replaceText(path.join(STAGE, 'src', 'app', 'projects', '[slug]', 'page.tsx'), (src) =>
      src.replace(
        "export const dynamic = 'force-dynamic';\nexport const dynamicParams = true;",
        `export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  const cms = await readCmsDbPublic();
  return cms.projects.map((p) => ({ slug: p.slug }));
}`
      )
    );

    replaceText(path.join(STAGE, 'src', 'app', 'blog', '[slug]', 'page.tsx'), (src) =>
      src.replace(
        "export const dynamic = 'force-dynamic';\nexport const dynamicParams = true;",
        `export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  const cms = await readCmsDbPublic();
  return cms.articles.map((a) => ({ slug: a.slug }));
}`
      )
    );

    // Replace /admin with static informational notice explaining local CMS workflow
    fs.writeFileSync(
      path.join(STAGE, 'src', 'app', 'admin', 'page.tsx'),
      `import type { Metadata } from 'next';
import { RollingPillButton } from '@/components/buttons/RollingPillButton';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Studio Admin (Local CMS Mode) | tnxproduction.',
  description: 'Run locally to upload reels, videos & photos or edit portfolio content.',
};

export default function AdminStaticPage() {
  return (
    <section
      style={{
        minHeight: '80dvh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: '18px',
        padding: '120px 6vw 64px',
        maxWidth: '780px',
        margin: '0 auto',
      }}
    >
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '44px', fontWeight: 300, margin: 0 }}>
        Studio Admin runs in Local CMS Mode
      </h1>
      <p style={{ margin: 0, lineHeight: 1.65 }}>
        This GitHub Pages site is a static production build. To upload new reels, videos, or
        photography stills and edit site content via the Admin Console, run the app locally using
        <code>npm run dev</code> or <code>npm run start</code>, open <code>/admin</code>, save your
        changes, and push to GitHub to redeploy automatically.
      </p>
      <RollingPillButton label="Return to Home" href="/home" variant="outline-theme" withDot />
    </section>
  );
}
`,
      'utf-8'
    );

    // Rewrite @font-face paths for GitHub Pages subpath (/TNXProduction)
    replaceText(path.join(STAGE, 'src', 'styles', '_typography.scss'), (src) =>
      src.replace(/url\('\/fonts\//g, `url('${BASE_PATH}/fonts/`)
    );

    const nextBin = path.join(STAGE, 'node_modules', 'next', 'dist', 'bin', 'next');
    const res = spawnSync(process.execPath, [nextBin, 'build', '--webpack'], {
      cwd: STAGE,
      env: { ...process.env, GITHUB_PAGES: 'true' },
      stdio: 'inherit',
    });

    if (res.status !== 0) {
      process.exitCode = res.status ?? 1;
      throw new Error(`Static GitHub Pages build failed with exit code ${res.status}`);
    }

    const stageOut = path.join(STAGE, 'out');
    fs.writeFileSync(path.join(stageOut, '.nojekyll'), '', 'utf-8');
    fs.cpSync(stageOut, OUT_DIR, { recursive: true });
    console.log('✓ Static GitHub Pages bundle exported cleanly to ./out (with .nojekyll)');
  } finally {
    rmSafe(STAGE);
  }
}

main();
