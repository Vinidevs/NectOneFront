import { test, expect } from '@playwright/test';

test('deve carregar a página inicial com sucesso', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/NectOne/i);
});