import { expect, test } from '@playwright/test';
import { initAsTesterUser } from '../helpers/e2e_auth';
import { apiUrl } from '../helpers/e2e_http';

const groupId = '8248811194835349084';
const groupAccessUrl = `/groups/by-id/${groupId}/access`;
const searchLabel = 'Search for existing content to set new group permissions';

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
  await page.goto(groupAccessUrl);

  const search = page.getByRole('searchbox', { name: searchLabel });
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

test('aligns the search with both grant tables on desktop and narrow screens', async ({ page }) => {
  await initAsTesterUser(page);
  await page.route(`${apiUrl}/groups/${groupId}/granted_permissions?**`, route => {
    const descendants = new URL(route.request().url()).searchParams.get('descendants') === '1';
    return route.fulfill({
      json: [ {
        source_group: { id: groupId, name: 'Class', current_user_can_grant_group_access: true },
        group: descendants ? { id: '2', name: 'Team' } : { id: groupId, name: 'Class' },
        item: { id: '10', type: 'Chapter', requires_explicit_entry: false, string: { title: 'Algebra', language_tag: 'en' } },
        permissions: {
          can_view: 'content', can_grant_view: 'none', can_watch: 'none', can_edit: 'none', is_owner: false,
          can_make_session_official: false, can_enter_from: '9999-12-31T23:59:59Z', can_enter_until: '9999-12-31T23:59:59Z',
          can_request_help_to: null,
        },
      } ],
    });
  });
  await page.goto(groupAccessUrl);

  const search = page.getByRole('searchbox', { name: searchLabel });
  const viewportSelector = 'alg-group-access .alg-table-horizontal-scroll';
  await expect(page.locator(viewportSelector)).toHaveCount(2);
  await search.fill('a'); // The clear button changes the input padding.

  for (const width of [ 1280, 480 ]) {
    await page.setViewportSize({ width, height: 900 });
    // Measure together after responsive reflow. On narrow screens the table may scroll inside its viewport.
    await expect.poll(() => search.evaluate((input, viewportSelector) => {
      const { left, right } = input.getBoundingClientRect();
      const viewports = Array.from(input.ownerDocument.querySelectorAll(viewportSelector));
      if (viewports.length !== 2) return Infinity;
      return Math.max(...viewports.flatMap(viewport => {
        const box = viewport.getBoundingClientRect();
        return [ Math.abs(left - box.left), Math.abs(right - box.right) ];
      }));
    }, viewportSelector), {
      message: `Both grant tables and the search should share their edges at ${width}px`,
    }).toBeLessThan(0.5);
  }
});
