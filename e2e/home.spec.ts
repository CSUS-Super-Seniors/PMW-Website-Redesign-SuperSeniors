import { expect, test, type Page, type TestInfo } from '@playwright/test';

async function capture(page: Page, testInfo: TestInfo, name: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  const path = testInfo.outputPath(name + '.png');
  await page.screenshot({ path, fullPage: true, animations: 'disabled' });
  await testInfo.attach(name, { path, contentType: 'image/png' });
}

for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
  { width: 320, height: 740 },
]) {
  test(`Home content and actions work at ${viewport.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    const captions = [
      'Oak dining table, refinished',
      'Rocking chair, repaired and restored',
      'Antique dresser, restored',
    ];
    await page.route('**/api/service-cities', (route) =>
      route.fulfill({
        json: {
          cities: [
            'Carmichael',
            'Fair Oaks',
            'Citrus Heights',
            'Orangevale',
            'Rancho Cordova',
            'Sacramento',
          ].map((name) => ({ name })),
        },
      }),
    );
    await page.route('**/api/public/gallery/recent', (route) =>
      route.fulfill({
        json: {
          items: [1, 2, 3].map((number) => ({
            id: `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`,
            beforeUrl: `https://images.example.test/before-${number}.svg`,
            afterUrl: `https://images.example.test/after-${number}.svg`,
            caption: captions[number - 1],
          })),
        },
      }),
    );
    await page.route('https://images.example.test/**', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><rect width="480" height="480" fill="wheat"/><text x="240" y="240" text-anchor="middle" fill="saddlebrown" font-family="sans-serif" font-size="24">${route.request().url().includes('before') ? 'Before' : 'After'}</text></svg>`,
      }),
    );
    const response = await page.goto('/');
    expect(response?.ok()).toBe(true);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Furniture repair that comes to you' }),
    ).toBeVisible();
    await expect(
      page.getByRole('list', { name: 'Recent before and after work' }).getByRole('img'),
    ).toHaveCount(6);
    for (const caption of captions)
      await expect(page.getByText(caption, { exact: true })).toBeVisible();
    await expect(page.getByText('Furniture repair and refinishing in Carmichael')).toBeVisible();
    await expect(
      page.getByText('Photo: refinished oak dining table', { exact: true }),
    ).toBeVisible();
    await expect(page.getByText(/We come to your home in Carmichael/)).toBeVisible();
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Call (916) 643-5686' }),
    ).toHaveAttribute('href', 'tel:+19166435686');
    await page.getByRole('link', { name: 'See where we work' }).scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await capture(page, testInfo, `home-${viewport.width}`);
    await page.getByRole('main').getByRole('link', { name: 'Request an estimate' }).click();
    await expect(page).toHaveURL('/estimate');
    await expect(page.getByLabel('Service address')).toBeVisible();
  });
}

for (const width of [1440, 390]) {
  test(`Home retries failed sections independently at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 });
    let galleryFails = true;
    let citiesFail = true;
    await page.route('**/api/public/gallery/recent', (route) =>
      route.fulfill(
        galleryFails ? { status: 503, json: { error: 'Unavailable' } } : { json: { items: [] } },
      ),
    );
    await page.route('**/api/service-cities', (route) =>
      route.fulfill(
        citiesFail
          ? { status: 429, json: { error: 'Too many requests' } }
          : { json: { cities: [{ name: 'Carmichael' }] } },
      ),
    );
    await page.goto('/');
    await expect(page.getByText('We could not load our recent work right now.')).toBeVisible();
    await expect(page.getByText('We could not load the cities we serve right now.')).toBeVisible();
    await capture(page, testInfo, `home-errors-${width}`);
    await page.getByRole('button', { name: 'Try recent work again' }).focus();
    galleryFails = false;
    await page.keyboard.press('Enter');
    await expect(page.getByText('More before and after photos coming soon')).toBeVisible();
    await expect(page.getByRole('group', { name: 'Recent work content' })).toBeFocused();
    await expect(page.getByText('We could not load the cities we serve right now.')).toBeVisible();
    await page.getByRole('button', { name: 'Try cities again' }).focus();
    citiesFail = false;
    await page.keyboard.press('Enter');
    await expect(page.getByText(/We come to your home in Carmichael\./)).toBeVisible();
    await expect(page.getByRole('group', { name: 'Service cities content' })).toBeFocused();
    await capture(page, testInfo, `home-empty-${width}`);
    await page.getByRole('link', { name: 'See all services' }).click();
    await expect(page).toHaveURL('/services');
  });
}
