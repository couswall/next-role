import {expect, test} from '@playwright/test';

test('homepage smoke: renders without runtime errors and keeps dashboard unavailable', async ({
    page,
}) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
        if (
            message.type() === 'error' &&
            /hydration|hydrated|didn't match|server rendered/i.test(message.text())
        ) {
            errors.push(message.text());
        }
    });

    const response = await page.goto('/');

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Next Role/);
    await expect(page.getByRole('heading', {level: 1})).toContainText('Next Role');
    await expect(page.getByRole('combobox', {name: 'Theme'})).toBeEnabled();
    await expect(
        page.getByRole('button', {name: /dashboard.*coming soon/i})
    ).toBeDisabled();
    await expect(page.getByRole('link', {name: /dashboard/i})).toHaveCount(0);
    await expect(page).toHaveURL('/');
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth
        )
    ).toBe(true);
    expect(errors).toEqual([]);
});

test('theme selection persists across a reload', async ({page}) => {
    await page.goto('/');
    const select = page.getByRole('combobox', {name: 'Theme'});

    await select.selectOption('dark');
    await expect(page.locator('html')).toHaveClass('dark');
    await page.reload();
    await expect(select).toHaveValue('dark');
    await expect(page.locator('html')).toHaveClass('dark');

    await select.selectOption('light');
    await expect(page.locator('html')).toHaveClass('light');
    await page.reload();
    await expect(select).toHaveValue('light');
    await expect(page.locator('html')).toHaveClass('light');
});

test('system selection follows live operating-system preference changes', async ({
    page,
}) => {
    await page.emulateMedia({colorScheme: 'dark'});
    await page.goto('/');
    const select = page.getByRole('combobox', {name: 'Theme'});

    await expect(select).toHaveValue('system');
    await expect(page.locator('html')).toHaveClass('dark');

    await page.emulateMedia({colorScheme: 'light'});
    await expect(page.locator('html')).toHaveClass('light');
    await expect(select).toHaveValue('system');

    await select.selectOption('dark');
    await expect(page.locator('html')).toHaveClass('dark');
    await select.selectOption('system');
    await expect(page.locator('html')).toHaveClass('light');
});
