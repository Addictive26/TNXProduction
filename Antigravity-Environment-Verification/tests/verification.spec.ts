import { test, expect } from '@playwright/test';

test.describe('Antigravity Environment Verification Suite', () => {
  test('renders cleanly, runs GSAP + ScrollTrigger + WebGL + Video + Modal + Form + History', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/', { waitUntil: 'networkidle' });

    // 1. GSAP entrance & reversible timeline
    await expect(page.getByTestId('hero-status')).toContainText('Verified', { timeout: 5000 });
    await page.getByTestId('reverse-hero-btn').click();
    await expect(page.getByTestId('reverse-hero-btn')).toHaveText('Replay Hero Entrance');
    await page.getByTestId('reverse-hero-btn').click();
    await expect(page.getByTestId('reverse-hero-btn')).toHaveText('Reverse Hero Entrance');

    // 2. Three.js WebGL + shader compilation + disposal
    const stage = page.locator('.webgl-stage');
    await expect(stage).toHaveAttribute('data-webgl-status', 'active');
    await expect(stage).toHaveAttribute('data-shader-compiled', 'true', { timeout: 5000 });
    await page.getByTestId('toggle-webgl-btn').click();
    await expect(stage).toHaveAttribute('data-webgl-status', 'disposed');
    await page.getByTestId('toggle-webgl-btn').click();
    await expect(stage).toHaveAttribute('data-shader-compiled', 'true', { timeout: 5000 });

    // 3. Modal open, Escape close, focus return
    const opener = page.getByTestId('open-modal-btn');
    await opener.click();
    await expect(page.getByTestId('inspection-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('inspection-modal')).toBeHidden();
    await expect(opener).toBeFocused();

    // 4. ScrollTrigger + Video playback + offscreen pause
    const videoSection = page.locator('#media');
    await videoSection.scrollIntoViewIfNeeded();
    await page.getByTestId('video-play-btn').click();
    await page.waitForTimeout(300);
    const isPlaying = await page.locator('video').evaluate((v: HTMLVideoElement) => !v.paused && v.readyState >= 2);
    expect(isPlaying).toBe(true);

    // Scroll back to top -> offscreen observer pauses video
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const isPausedOffscreen = await page.locator('video').evaluate((v: HTMLVideoElement) => v.paused);
    expect(isPausedOffscreen).toBe(true);

    // 5. Accessible form validation & submit
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.getByTestId('submit-form-btn').click();
    await expect(page.getByTestId('form-error')).toBeVisible();
    await page.fill('#contact-name', 'Antigravity Verifier');
    await page.fill('#contact-email', 'verify@example.com');
    await page.getByTestId('submit-form-btn').click();
    await expect(page.getByTestId('form-success')).toContainText('Antigravity Verifier');

    // 6. Hash navigation & browser history
    await page.locator('header nav a[href="#capabilities"]').click();
    await expect(page).toHaveURL(/#capabilities/);
    await page.locator('header nav a[href="#contact"]').click();
    await expect(page).toHaveURL(/#contact/);
    await page.goBack();
    await expect(page).toHaveURL(/#capabilities/);

    expect(errors).toEqual([]);
  });

  test('respects prefers-reduced-motion: reduce', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('hero-status')).toContainText('reduced motion active');
  });
});
