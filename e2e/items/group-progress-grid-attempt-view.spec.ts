import { APIRequestContext, Page, Request, expect, test } from '@playwright/test';
import { initAsTesterUser } from '../helpers/e2e_auth';
import { apiUrl } from '../helpers/e2e_http';
import { rootItemId } from './create-item-fixture';

/*
 * Covers the frontend side of the first-attempt view of the progress grid (France-ioi/AlgoreaFrontend#2408):
 * the control, the URL query parameter, the `attempt_view=first` parameter of the progress request and the display
 * of its response (the participants of a new chapter have no attempt, so their `attempt_id` is null).
 *
 * It does not assert first-attempt scores: they are computed and tested by the backend (France-ioi/AlgoreaBackend#1469).
 *
 * The items are created by the tester user (so it owns and can watch them) rather than taken from the shared dev
 * data, so that whether they allow multiple attempts does not depend on someone else's edits.
 */

const observedGroupId = '4462192261130512818'; // a group the tester user manages, as in group-progress-grid.spec.ts

function testerToken(): string {
  const token = process.env.E2E_TESTERUSER_TOKEN;
  if (!token) throw new Error('a key for the tester user should be provided in "E2E_TESTERUSER_TOKEN" env var');
  return token;
}

async function createChapter(request: APIRequestContext, allowsMultipleAttempts: boolean): Promise<string> {
  const response = await request.post(`${apiUrl}/items`, {
    headers: { Authorization: `Bearer ${testerToken()}` },
    data: {
      title: `E2E_AttemptView_${allowsMultipleAttempts ? 'multiple' : 'single'}_${Date.now()}`,
      type: 'Chapter',
      language_tag: 'en',
      allows_multiple_attempts: allowsMultipleAttempts,
      parent: { item_id: rootItemId },
    },
  });
  expect(response.ok(), `createChapter POST failed: ${response.status()} ${await response.text()}`).toBeTruthy();
  const json = await response.json() as { data?: { id?: string } };
  if (!json.data?.id) throw new Error('createChapter: missing id in API response');
  return json.data.id;
}

async function deleteChapter(request: APIRequestContext, itemId: string | undefined): Promise<void> {
  if (!itemId) return; // creation failed, nothing to clean up
  const response = await request.delete(`${apiUrl}/items/${itemId}`, { headers: { Authorization: `Bearer ${testerToken()}` } });
  expect.soft(response.ok(), `deleteChapter failed: ${response.status()} ${await response.text()}`).toBeTruthy();
}

const progressUrl = (itemId: string): string => `/a/${itemId};p=${rootItemId};pa=0;og=${observedGroupId}/progress`;

const isProgressRequest = (itemId: string) => (request: Request): boolean => {
  const url = new URL(request.url());
  return /\/groups\/\d+\/(user|team|group)-progress$/.test(url.pathname)
    && url.searchParams.get('parent_item_ids') === itemId;
};

const attemptViewControl = (page: Page) => page.getByTestId('attempt-view-control');

test.describe('progress grid attempt view', () => {
  test.beforeEach(async ({ page }) => {
    await initAsTesterUser(page);
  });

  test.describe('on an item allowing multiple attempts', () => {
    let createdItemId: string | undefined;
    test.beforeEach(async ({ request }) => {
      createdItemId = undefined;
      createdItemId = await createChapter(request, true);
    });
    test.afterEach(async ({ request }) => {
      await deleteChapter(request, createdItemId);
    });

    test('loads the first attempt of the participants when chosen, and keeps it on reload', async ({ page }) => {
      const itemId = createdItemId;
      if (!itemId) throw new Error('the chapter is not created');
      await test.step('offers the best and first-attempt views, best by default', async () => {
        const bestRequest = page.waitForRequest(isProgressRequest(itemId));
        await page.goto(progressUrl(itemId));
        expect(new URL((await bestRequest).url()).searchParams.has('attempt_view')).toBe(false);
        await expect(attemptViewControl(page).getByTestId('selection-control-value'))
          .toHaveText([ 'All attempts (best)', 'First attempt only' ]);
        await expect(attemptViewControl(page).locator('.tabs-item.active')).toHaveText('All attempts (best)');
      });

      await test.step('choosing the first attempt puts it in the URL and in the progress request', async () => {
        const firstRequest = page.waitForRequest(request =>
          isProgressRequest(itemId)(request) && new URL(request.url()).searchParams.get('attempt_view') === 'first'
        );
        await attemptViewControl(page).getByText('First attempt only').click();
        await firstRequest;
        await expect(page).toHaveURL(/[?&]attemptView=first(&|$)/);
        await expect(attemptViewControl(page).locator('.tabs-item.active')).toHaveText('First attempt only');
      });

      await test.step('reloading keeps the first-attempt view', async () => {
        const firstRequest = page.waitForRequest(request =>
          isProgressRequest(itemId)(request) && new URL(request.url()).searchParams.get('attempt_view') === 'first'
        );
        await page.reload();
        await firstRequest;
        await expect(page).toHaveURL(/[?&]attemptView=first(&|$)/);
        await expect(attemptViewControl(page).locator('.tabs-item.active')).toHaveText('First attempt only');
      });

      await test.step('displays the first-attempt progress, including participants without any attempt', async () => {
        await expect(page.locator('alg-group-progress-grid table')).toBeVisible();
        await expect(page.getByText('Error while loading the data')).toHaveCount(0);
      });
    });
  });

  test.describe('on an item not allowing multiple attempts', () => {
    let createdItemId: string | undefined;
    test.beforeEach(async ({ request }) => {
      createdItemId = undefined;
      createdItemId = await createChapter(request, false);
    });
    test.afterEach(async ({ request }) => {
      await deleteChapter(request, createdItemId);
    });

    test('hides the attempt view control', async ({ page }) => {
      const itemId = createdItemId;
      if (!itemId) throw new Error('the chapter is not created');
      const progressRequest = page.waitForRequest(isProgressRequest(itemId));
      await page.goto(progressUrl(itemId));
      await progressRequest;
      await expect(page.locator('alg-group-progress-grid')).toBeVisible();
      await expect(attemptViewControl(page)).toHaveCount(0);
    });
  });
});
