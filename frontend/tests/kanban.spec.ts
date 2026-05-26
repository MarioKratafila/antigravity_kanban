import { test, expect } from '@playwright/test';

test.describe('Kanban Board', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the main board and default columns', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Kanban Board');
    
    // Check initial columns
    const columns = page.locator('input[aria-label^="Rename"]');
    await expect(columns).toHaveCount(5);
    await expect(columns.nth(0)).toHaveValue('To Do');
    await expect(columns.nth(4)).toHaveValue('Done');
  });

  test('should rename a column', async ({ page }) => {
    const firstColumnInput = page.locator('input[aria-label^="Rename"]').nth(0);
    await firstColumnInput.fill('Backlog');
    await expect(firstColumnInput).toHaveValue('Backlog');
  });

  test('should add a new card', async ({ page }) => {
    // Click "Add a card" in the first column
    const addButtons = page.locator('button:has-text("Add a card")');
    await addButtons.nth(0).click();

    // Fill in the form
    await page.locator('input[placeholder="Card Title"]').fill('New E2E Task');
    await page.locator('textarea[placeholder="Details (optional)"]').fill('Testing details');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    // Verify card exists
    await expect(page.locator('h4', { hasText: 'New E2E Task' })).toBeVisible();
    await expect(page.locator('p', { hasText: 'Testing details' })).toBeVisible();
  });

  test('should delete a card', async ({ page }) => {
    const cardTitle = 'Research Next.js 14';
    const card = page.locator('li', { hasText: cardTitle });
    
    await expect(card).toBeVisible();
    
    // Force click the delete button
    await card.locator('button[aria-label="Delete card"]').click({ force: true });
    
    // Verify card is gone
    await expect(page.locator('li', { hasText: cardTitle })).toHaveCount(0);
  });
});
