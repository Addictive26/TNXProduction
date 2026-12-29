import { expect, test } from '@playwright/test';

const ROUTES_TO_CHECK = [
  '/home',
  '/work',
  '/our-services',
  '/about',
  '/blog-page',
  '/get-an-offer',
  '/projects/edf-les-surprises',
  '/blog/heartbreak-into-art-behind-our-award-winning-campaign-for-payhawk',
];

test.describe('Core Navigation, Interactive States & Zero-Error Verification', () => {
  let savedCmsSnapshot: unknown = null;

  test.beforeAll(async ({ request }) => {
    const res = await request.get('/api/cms?scope=admin');
    if (res.ok()) {
      savedCmsSnapshot = await res.json();
    }
    await request.post('/api/cms', { data: { action: 'reset-defaults' } });
  });

  test.afterAll(async ({ request }) => {
    if (savedCmsSnapshot) {
      await request.put('/api/cms', { data: savedCmsSnapshot });
    }
  });

  test('All primary routes render cleanly with zero console/page errors and zero overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      pageErrors.push(`${page.url()}: ${err.message}`);
    });

    await page.setViewportSize({ width: 1440, height: 900 });

    for (const route of ROUTES_TO_CHECK) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await expect(page.locator('h1').first()).toBeAttached();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
    }

    expect(consoleErrors, 'Console errors across routes').toEqual([]);
    expect(pageErrors, 'Uncaught page errors across routes').toEqual([]);
  });

  test('/home hero carousel pagination, Play modal, tnxproduction. preloader, and Triptych Menu navigation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/home', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('page-transition')).toContainText('tnxproduction.');
    await page.waitForTimeout(1150);

    for (let i = 0; i < 6; i++) {
      await expect(page.getByTestId(`hero-bullet-${i}`)).toBeVisible();
    }

    await expect(page.getByTestId('hero-slide-0')).toContainText('Beardo');
    await expect(page.getByTestId('hero-slide-0')).toContainText('New Promise');

    await page.getByTestId('hero-bullet-1').click();
    await expect(page.getByTestId('hero-slide-1')).toContainText('Monsoon Echoes');

    await page.getByTestId('hero-bullet-0').click();
    await page.getByTestId('hero-slide-0').locator('[data-cursor="play"]').click();
    await expect(page.getByTestId('video-modal')).toBeVisible();
    await expect(page.getByTestId('video-modal')).toContainText('Beardo');

    // Escape closes VideoModal
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('video-modal')).toBeHidden();

    // Navigate via Fullscreen Triptych Menu (Work | Services | About)
    await page.getByTestId('menu-toggle').click();
    await expect(page.getByTestId('fullscreen-menu')).toBeVisible();
    await expect(page.getByTestId('fullscreen-menu')).toContainText('namaste@tnxproduction.com');
    await expect(page.getByTestId('fullscreen-menu').getByRole('link', { name: 'Services' })).toBeVisible();
    await expect(page.getByTestId('fullscreen-menu').getByRole('link', { name: 'About' })).toBeVisible();
    await page.getByTestId('fullscreen-menu').getByRole('link', { name: 'Work' }).click();
    await page.waitForURL('**/work', { timeout: 5000 });
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Explore our work');
  });

  test('/work category filters, Video/Photo toggle, 3-col grid & light/dark ND filter persistence', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/work', { waitUntil: 'networkidle' });

    const initialCount = await page.getByTestId('work-grid').locator('a').count();
    expect(initialCount).toBeGreaterThanOrEqual(6);

    // Verify PDF page 05 first 6 cards order (Calgon, EDF, Vanish, Don't let me die, Pufies, Durex)
    const firstSixTitles = await page
      .getByTestId('work-grid')
      .locator('h2')
      .evaluateAll((els) => els.slice(0, 6).map((el) => el.textContent?.trim()));
    expect(firstSixTitles).toEqual(['Calgon', 'EDF', 'Vanish', "Don't let me die", 'Pufies', 'Durex']);

    // Filter category check (Documentary -> Monsoon Echoes)
    await page.getByTestId('work-filter-documentary').click();
    const docCount = await page.getByTestId('work-grid').locator('a').count();
    expect(docCount).toBeGreaterThanOrEqual(1);

    await page.getByTestId('work-filter-all').click();
    expect(await page.getByTestId('work-grid').locator('a').count()).toBe(initialCount);

    // Photo mode toggle check
    await page.getByTestId('work-mode-photo').click();
    await expect(page.getByTestId('work-mode-photo')).toHaveAttribute('aria-pressed', 'true');
    const photoCount = await page.getByTestId('work-grid').locator('a').count();
    expect(photoCount).toBeGreaterThanOrEqual(4);
    await page.getByTestId('work-mode-video').click();

    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('#content')).toHaveClass(/dark-mode/);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#content')).toHaveClass(/dark-mode/);
    await page.getByTestId('theme-toggle').click();
  });

  test('/our-services stacked Manila-folder tabs & /about TNX crew + Footer partners', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/our-services', { waitUntil: 'networkidle' });
    await page.getByTestId('service-tab-production').click();
    await expect(page.getByTestId('service-panel')).toContainText('Directing');
    await page.getByTestId('service-tab-post-production').click();
    await expect(page.getByTestId('service-panel')).toContainText('Motion Graphics');

    await page.goto('/about', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'The people behind tnxproduction'
    );
    await page.getByRole('button', { name: /Tanmoy/i }).click();
    await expect(page.getByText('tanmoy@tnxproduction.com')).toBeVisible();

    await expect(page.getByTestId('site-footer')).toContainText('Maximus Studios');
    await expect(page.getByTestId('site-footer')).toContainText('Hustler and Monk Productions');
    await expect(page.getByTestId('site-footer')).toContainText('+91 869 889 4468');
  });

  test('/get-an-offer 1/3 -> 3/3 contact-first wizard validation & legacy preset toggle check', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/get-an-offer', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('offer-step-indicator')).toContainText('1/3');

    // Empty Step 1 validation check
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByTestId('offer-error')).toBeVisible();

    await page.fill('#offer-full-name', 'Test Producer');
    await page.fill('#offer-email', 'producer@test.invalid');
    await page.fill('#offer-phone', '+918698894468');
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByTestId('offer-step-indicator')).toContainText('2/3');

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByTestId('offer-step-indicator')).toContainText('3/3');

    await page.check('#offer-consent');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByTestId('offer-confirmation')).toContainText('Test Producer');

    // Verify optional handplayed fallback preset still resolves cleanly
    await page.goto('/about?preset=handplayed', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('site-header')).toContainText('handplayed.');
  });

  test('404 not-found route renders graceful recovery view', async ({ page }) => {
    const response = await page.goto('/non-existent-route-verification');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('This frame is missing from the reel.');
  });

  test('/admin Studio CMS: upload video/photo, byte-range streaming, live project publish, tabs & clean reset', async ({
    page,
    request,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      pageErrors.push(`${page.url()}: ${err.message}`);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/admin', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('admin-console')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Studio Control Center');

    // Navigate to Media Vault & upload real local sample .mp4 + .webp
    await page.getByTestId('admin-nav-media').click();
    await expect(page.getByTestId('media-vault-grid')).toBeVisible();

    const fileInput = page.getByTestId('media-vault-file-input');
    await fileInput.setInputFiles([
      'public/videos/showreel-2022.mp4',
      'public/posters/showreel-2022.webp',
    ]);
    await expect(page.getByTestId('admin-toast')).toContainText('Uploaded 2 file(s)', {
      timeout: 15000,
    });

    // Also verify automatic multi-chunk binary upload for large reels (> 900 KB)
    await fileInput.setInputFiles({
      name: 'large-reel-chunked-test.mp4',
      mimeType: 'video/mp4',
      buffer: Buffer.alloc(1_250_000, 0x41),
    });
    await expect(page.getByTestId('admin-toast')).toContainText('Uploaded 1 file(s)', {
      timeout: 20000,
    });

    // Query uploaded media items from API to confirm disk persistence & test HTTP 206 byte-range video streaming
    const mediaRes = await request.get('/api/admin/media');
    expect(mediaRes.ok()).toBe(true);
    const mediaPayload = (await mediaRes.json()) as {
      items: Array<{ id: string; url: string; kind: string; source: string; fileName: string; sizeBytes: number }>;
    };
    const uploadedVideo = mediaPayload.items.find(
      (m) => m.source === 'uploaded' && m.kind === 'video' && m.fileName.includes('showreel-2022')
    );
    const uploadedImage = mediaPayload.items.find(
      (m) => m.source === 'uploaded' && m.kind === 'image' && m.fileName.includes('showreel-2022')
    );
    const uploadedChunkedVideo = mediaPayload.items.find(
      (m) => m.source === 'uploaded' && m.kind === 'video' && m.fileName.includes('large-reel-chunked-test')
    );
    expect(uploadedVideo, 'Uploaded MP4 should be listed in Media Vault').toBeTruthy();
    expect(uploadedImage, 'Uploaded WebP should be listed in Media Vault').toBeTruthy();
    expect(uploadedChunkedVideo, 'Chunk-assembled >900KB MP4 should be listed in Media Vault').toBeTruthy();
    expect(uploadedChunkedVideo!.sizeBytes).toBe(1_250_000);

    const chunkRangeRes = await request.get(uploadedChunkedVideo!.url, {
      headers: { Range: 'bytes=900000-901023' },
    });
    expect(chunkRangeRes.status()).toBe(206);

    const rangeRes = await request.get(uploadedVideo!.url, {
      headers: { Range: 'bytes=0-1023' },
    });
    expect(rangeRes.status()).toBe(206);
    expect(rangeRes.headers()['accept-ranges']).toBe('bytes');
    expect(rangeRes.headers()['content-range']).toMatch(/^bytes 0-1023\//);

    const imgRes = await request.get(uploadedImage!.url);
    expect(imgRes.status()).toBe(200);

    // Filter Media Vault to uploaded items & create a project from the uploaded video
    await page.getByRole('button', { name: 'Uploaded by Admin' }).click();
    await page.getByRole('button', { name: '+ Make Project' }).first().click();

    // Also test direct 5.5 MB video upload via MediaFieldInput inside Project Editor (8 chunks @ 700 KB)
    await expect(page.getByTestId('admin-project-editor')).toBeVisible();
    await page
      .getByTestId('admin-project-editor')
      .getByTestId('media-field-file-input')
      .first()
      .setInputFiles({
        name: 'calgon-5mb-reel-test.mp4',
        mimeType: 'video/mp4',
        buffer: Buffer.alloc(5_500_000, 0x42),
      });
    await expect(page.getByTestId('admin-toast')).toContainText('Uploaded 1 file(s)', {
      timeout: 25000,
    });

    const afterFieldUpload = (await (await request.get('/api/admin/media')).json()) as {
      items: Array<{ id: string; fileName: string; sizeBytes: number }>;
    };
    const uploadedFiveMb = afterFieldUpload.items.find((m) =>
      m.fileName.includes('calgon-5mb-reel-test')
    );
    expect(uploadedFiveMb, '5.5 MB chunked video from MediaFieldInput should exist').toBeTruthy();
    expect(uploadedFiveMb!.sizeBytes).toBe(5_500_000);

    await page.fill('#proj-title', 'E2E Studio Cut');
    await page.fill('#proj-slug', 'e2e-studio-cut');
    await expect(page.getByTestId('admin-dirty-badge')).toBeVisible();

    await page.getByTestId('admin-save-all').click();
    await expect(page.getByTestId('admin-dirty-badge')).toHaveCount(0);

    // Verify YouTube URL pasting in Main Video / Reel shows real YouTube thumbnail & iframe playback
    await page.getByLabel('Main Video / Reel (.mp4 / .mov / YouTube / Vimeo)').fill(
      'https://www.youtube.com/watch?v=0yZcDeVsj_Y'
    );
    await expect(
      page.locator('img[src="https://i.ytimg.com/vi/0yZcDeVsj_Y/hqdefault.jpg"]')
    ).toBeVisible();
    await page.getByTestId('admin-save-all').click();
    await expect(page.getByTestId('admin-dirty-badge')).toHaveCount(0);

    // Open the newly created project SSR route directly to verify live YouTube embed & modal playback
    await page.goto('/projects/e2e-studio-cut', { waitUntil: 'networkidle' });
    await expect(page.locator('h1').first()).toContainText('E2E Studio Cut');
    await expect(
      page.locator('iframe[src*="youtube-nocookie.com/embed/0yZcDeVsj_Y"]')
    ).toBeVisible();
    await page.getByRole('button', { name: /Play E2E Studio Cut/i }).click();
    await expect(page.getByTestId('video-modal-embed')).toHaveAttribute(
      'src',
      /youtube-nocookie\.com\/embed\/0yZcDeVsj_Y/
    );
    await page.keyboard.press('Escape');

    await page.goto('/work', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('work-grid')).toContainText('E2E Studio Cut');

    // Return to /admin and exercise remaining section tabs
    await page.goto('/admin', { waitUntil: 'networkidle' });
    for (const tab of ['brand', 'services', 'people', 'blog', 'inquiries'] as const) {
      await page.getByTestId(`admin-nav-${tab}`).click();
    }
    await expect(page.getByText(/Project Inquiries Inbox/)).toBeVisible();
    await expect(page.getByText('Admin Passcode Protection & Recovery')).toBeVisible();

    // Clean up any E2E test inquiries, uploaded test files & restore pristine CMS defaults
    const inqRes = await request.get('/api/inquiries');
    if (inqRes.ok()) {
      const inqPayload = (await inqRes.json()) as {
        inquiries: Array<{ id: string; email: string }>;
      };
      for (const item of inqPayload.inquiries) {
        if (item.email === 'producer@test.invalid') {
          await request.delete('/api/inquiries', { data: { id: item.id } });
        }
      }
    }
    if (uploadedVideo) {
      await request.delete('/api/admin/media', { data: { id: uploadedVideo.id } });
    }
    if (uploadedImage) {
      await request.delete('/api/admin/media', { data: { id: uploadedImage.id } });
    }
    if (uploadedChunkedVideo) {
      await request.delete('/api/admin/media', { data: { id: uploadedChunkedVideo.id } });
    }
    if (uploadedFiveMb) {
      await request.delete('/api/admin/media', { data: { id: uploadedFiveMb.id } });
    }
    const resetRes = await request.post('/api/cms', {
      data: { action: 'reset-defaults' },
    });
    expect(resetRes.ok()).toBe(true);

    expect(consoleErrors, 'Console errors during /admin workflow').toEqual([]);
    expect(pageErrors, 'Uncaught page errors during /admin workflow').toEqual([]);
  });
});
