import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

test.describe('Learn 3D core flows', () => {
  test('opens on Home in French, launches 01a, checks feedback, decimal comma, and persists across reload', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Apprendre la 3D pas à pas/i })).toBeVisible();

    await page.getByRole('link', { name: /Commencer la leçon 01a/i }).click();
    await expect(page.getByRole('heading', { name: /01a · Déplacer un point/i })).toBeVisible();

    // Open Practice tab
    await page.getByRole('tab', { name: /Exercices/i }).click();

    // Submit wrong sign first (-5)
    const input = page.getByRole('textbox', { name: /Ta réponse/i });
    await input.fill('-5');
    await input.blur();
    await page.getByRole('button', { name: /^Vérifier$/i }).click();
    await expect(page.getByText(/^Vérifie le signe$/i)).toBeVisible();

    // Accept decimal comma equivalent (5,0)
    await input.fill('5,0');
    await input.blur();
    await page.getByRole('button', { name: /^Vérifier$/i }).click();
    await expect(page.getByText(/^Bravo !$/i)).toBeVisible();

    // Reload and verify progress persisted (1/3)
    await page.reload();
    await expect(page.getByText(/1\/3/)).toBeVisible();
  });

  test('switches header language to EN and AR, and enables 2D lines mode in Settings', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Changer de langue/i).selectOption('en');
    await expect(page.getByRole('heading', { name: /Learn 3D step by step/i })).toBeVisible();

    await page.getByLabel(/Switch language/i).selectOption('ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.goto('/#/settings');
    await page.getByLabel(/عرض 3D/i).selectOption('wireframe');

    await page.goto('/#/lesson/01c');
    await expect(page.getByText(/2D|شبكة/)).toBeVisible();
  });

  test('exports backup JSON and shows 24 ready lessons on Home', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/24/)).toBeVisible();
    await page.goto('/#/settings');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Exporter ma sauvegarde/i }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^learn-3d-backup-.*\.json$/);
  });

  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow on Home and 01a at ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);

      await page.goto('/');
      await expect(page.getByRole('heading', { name: /Apprendre la 3D pas à pas/i })).toBeVisible();
      const homeOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(homeOverflow).toBeLessThanOrEqual(1);

      await page.goto('/#/lesson/01a');
      await expect(page.getByRole('heading', { name: /01a · Déplacer un point/i })).toBeVisible();
      const lessonOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(lessonOverflow).toBeLessThanOrEqual(1);
    });
  }
});
