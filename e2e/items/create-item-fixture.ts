import { test as base, expect } from './fixture';
import { apiUrl } from 'e2e/helpers/e2e_http';

interface ItemData {
  itemName: string,
  itemId: string,
}

interface CreateGroupFixtures {
  /** Creation type label passed to alg-add-content (exact match). Default: Chapter. */
  itemCreationType: string,
  createItem: ItemData | undefined,
  deleteItem: ItemData | undefined,
}

export const rootItemId = '1751831682141956756';

/**
 * Map the UI "add content" card label to the POST /items body.
 * Creating via API avoids loading the E2E root's edit-children page (hundreds of leftover
 * children), which was burning most of the 30s test budget on Firefox before the spec body ran.
 */
function createItemRequestBody(itemName: string, itemCreationType: string): Record<string, unknown> {
  const parent = { item_id: rootItemId };
  if (itemCreationType === 'Chapter with manual participation') {
    return {
      title: itemName,
      type: 'Chapter',
      language_tag: 'en',
      requires_explicit_entry: true,
      parent,
    };
  }
  return {
    title: itemName,
    type: itemCreationType,
    language_tag: 'en',
    parent,
  };
}

export const test = base.extend<CreateGroupFixtures>({
  itemCreationType: [ 'Chapter', { option: true }],
  createItem: async ({ request, itemCreationType }, use) => {
    const itemName = `E2E_Item_${ Date.now() }`;
    const token = process.env.E2E_TESTERUSER_TOKEN;
    if (!token) throw new Error('a key for the tester user should be provided in "E2E_TESTERUSER_TOKEN" env var');

    const response = await request.post(`${apiUrl}/items`, {
      headers: { Authorization: `Bearer ${token}` },
      data: createItemRequestBody(itemName, itemCreationType),
    });
    expect(response.ok(), `createItem POST failed: ${ response.status() } ${ await response.text() }`).toBeTruthy();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const json: { data: { id: string | undefined } | undefined } = await response.json();
    const itemId = json.data?.id;
    if (!itemId) throw new Error('createItem: missing id in API response');
    await use({ itemName, itemId });
  },
  deleteItem: async ({ page, itemContentPage, createItem }, use) => {
    if (!createItem) return;
    // Chapter deletion needs a selected attempt to check emptiness. Explicit-entry items have no
    // attempt until started, so resolve/create one before opening Parameters.
    await Promise.all([
      page.goto(`a/${createItem.itemId};p=${rootItemId};pa=0`, { waitUntil: 'domcontentloaded' }),
      itemContentPage.waitForItemResponse(createItem.itemId),
    ]);
    const startBtn = page.getByRole('button', { name: 'Start this activity' });
    if (await startBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await Promise.all([
        startBtn.click(),
        page.waitForResponse(response =>
          response.request().method() === 'POST' &&
          /\/items\/[\d/]+\/attempts\?/.test(response.url()) &&
          response.ok()
        ),
      ]);
    }
    await expect.poll(() => /(?:^|[;/])a=\d+/.test(page.url()), { timeout: 15000 }).toBe(true);
    await itemContentPage.openParametersTab();
    await itemContentPage.checksIsDeleteButtonVisible();
    // `deleteItem` already waits for the DELETE response, and the next assertion below
    // (`checksIsTitleVisible('E2E-generated-items')`) proves the post-deletion navigation
    // happened. We deliberately don't assert on the toast here: toasts auto-dismiss after 5s
    // and asserting on them races with that timer on slow CI runners.
    await itemContentPage.deleteItem();
    await itemContentPage.checksIsTitleVisible('E2E-generated-items');
    await page.goto(`a/${createItem.itemId};p=${rootItemId};pa=0`, { waitUntil: 'domcontentloaded' });
    await itemContentPage.checksIsAllowToViewMessageNotVisible();
    await use({ itemName: createItem.itemName, itemId: createItem.itemId });
  },
});

export { expect, Page } from '@playwright/test';
