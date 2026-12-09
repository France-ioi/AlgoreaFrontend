import { expect, test } from '@playwright/test';
import { initAsTesterUser } from '../helpers/e2e_auth';
import { apiUrl } from '../helpers/e2e_http';

test('clears the group access search using the keyboard', async ({ page }) => {
  await initAsTesterUser(page);
  await page.route(`${apiUrl}/items/search?**`, route => route.fulfill({
    json: [ {
      id: '10',
      title: 'Algebra',
      type: 'Chapter',
      permissions: { can_view: 'content', can_grant_view: 'enter', can_watch: 'none', can_edit: 'none', is_owner: false },
    } ],
  }));
  await page.goto('/groups/by-id/8248811194835349084/access');

  const search = page.getByRole('searchbox', { name: 'Search for existing content to set group permissions' });
  const clear = page.getByRole('button', { name: 'Clear search' });
  const result = page.getByRole('button', { name: 'Set permissions on Algebra' });
  await expect(search).toBeVisible();
  await expect(clear).toHaveCount(0);
  await search.fill('algebra');
  await expect(result).toBeVisible();

  await search.press('Tab');
  await expect(clear).toBeFocused();
  await clear.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(clear).toHaveCount(0);
  await expect(result).toHaveCount(0);
});
