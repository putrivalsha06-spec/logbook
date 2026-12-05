import { expect, test } from '@playwright/test';

test.describe('LogBook static app E2E', () => {
  test('loads initial 27 tasks and 4 PICs, and brand link resets cleanly', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Ringkasan Pekerjaan' })).toBeVisible();
    await expect(page.getByTestId('stat-card-all')).toContainText('27');
    await expect(page.getByTestId('stat-card-Berjalan')).toContainText('11');
    await expect(page.getByTestId('stat-card-Tertunda')).toContainText('8');
    await expect(page.getByTestId('stat-card-Selesai')).toContainText('8');

    await page.getByRole('button', { name: 'Tim & PIC' }).click();
    await expect(page.getByRole('heading', { name: 'Daftar PIC' })).toBeVisible();
    await expect(page.getByText('4 PIC')).toBeVisible();

    await page.getByRole('link', { name: /kembali ke ringkasan/i }).click();
    await expect(page.getByRole('heading', { name: 'Ringkasan Pekerjaan' })).toBeVisible();
    expect(page.url()).not.toContain('404');
  });

  test('missing ?tugas= deep-link keeps workspace usable and shows toast warning', async ({ page }) => {
    await page.goto('/?tugas=999');

    await expect(page.getByRole('heading', { name: 'Ringkasan Pekerjaan' })).toBeVisible();
    await expect(page.getByTestId('toast-banner')).toContainText('AK-999 tidak ditemukan');
    await expect(page.getByTestId('stat-card-all')).toContainText('27');
  });

  test('creates task, rolls back future progress via delete confirmation, and deletes task', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('stat-card-all')).toContainText('27');

    await page.getByTestId('primary-cta-btn').click();
    await page.locator('input[name="title"]').fill('Audit klaim E2E');
    await page.locator('input[name="start"]').fill('2026-12-01');
    await page.locator('input[name="picIds"]').first().check();
    await page.getByRole('button', { name: 'Simpan Pekerjaan' }).click();

    await expect(page.getByRole('heading', { name: 'Audit klaim E2E' })).toBeVisible();
    await expect(page.getByTestId('stat-card-all')).toContainText('28');

    // Log accidental future-dated Selesai progress entry
    await page.getByRole('button', { name: 'Update Progres' }).click();
    await page.locator('input[name="date"]').fill('2027-12-05');
    await page.locator('select[name="author"]').selectOption({ index: 1 });
    await page.locator('select[name="status"]').selectOption('Selesai');
    await page.locator('input[name="finish"]').fill('2027-12-05');
    await page.locator('textarea[name="note"]').fill('Salah tahun input');
    await page.getByRole('button', { name: 'Simpan Pembaruan' }).click();

    await expect(page.getByRole('dialog')).toContainText('100%');
    await expect(page.getByRole('dialog')).toContainText('Riwayat Pekerjaan (1)');

    // Delete that wrong history entry with confirmation -> reverts back to 0% & Berjalan
    await page.locator('[data-testid^="delete-event-"]').first().click();
    await page.getByTestId('confirm-submit').click();

    await expect(page.getByRole('dialog')).toContainText('Riwayat Pekerjaan (0)');
    await expect(page.getByRole('dialog')).toContainText('0%');

    // Delete the created task with confirmation -> reverts total count to 27
    await page.getByTestId('delete-task-btn').click();
    await page.getByTestId('confirm-submit').click();

    await expect(page.getByTestId('stat-card-all')).toContainText('27');
  });

  test('persisted headOfficeEmail pre-fills Follow-up dialog recipient', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Pengaturan & Data' }).click();
    await page.locator('input[name="headOfficeEmail"]').fill('pusat.ops@example.test');
    await page.getByTestId('save-settings-btn').click();
    await expect(page.getByTestId('toast-banner')).toContainText('Pengaturan ruang kerja tersimpan');

    await page.getByRole('button', { name: /Ringkasan/i }).click();
    await page.getByTestId('task-row-1').getByRole('button').first().click();
    await page.getByRole('button', { name: 'Follow-up ke Pusat' }).click();

    await expect(page.locator('input[name="recipient"]')).toHaveValue('pusat.ops@example.test');
  });

  test('renders cleanly at 375px mobile and 768px tablet viewports without overflow or errors', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Ringkasan Pekerjaan' })).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);

    await page.getByRole('button', { name: 'Buka menu' }).click();
    await expect(page.locator('#sidebar')).toBeVisible();
    await page.getByRole('button', { name: 'Tim & PIC' }).click();
    await expect(page.getByRole('heading', { name: 'Daftar PIC' })).toBeVisible();

    await page.setViewportSize({ width: 768, height: 1024 });
    const tabletScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(tabletScrollWidth).toBeLessThanOrEqual(768);
    await page.getByRole('button', { name: 'Buka menu' }).click();
    await page.getByRole('link', { name: /kembali ke ringkasan/i }).click();
    await expect(page.getByTestId('stat-card-all')).toContainText('27');
    expect(pageErrors).toEqual([]);
  });
});
