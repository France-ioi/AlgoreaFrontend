import { test, expect, Page } from '../common/fixture';
import { initAsTesterUser } from '../helpers/e2e_auth';
import { rootItemId } from 'e2e/items/create-item-fixture';
import { apiUrl } from 'e2e/helpers/e2e_http';

const testThumbnailUrl = 'https://cdn.prod.website-files.com/66d16ac0a28e9fc29617fc2e/673b41ccea45ed2c55cf536b_angular-16-banner.jpg';
const secondTestThumbnailUrl = 'https://www.ryadel.com/wp-content/uploads/2017/10/angular-logo.jpg';

/**
 * Register the GET /items/{id} listener before navigation so a cached (or very fast) response
 * cannot land between `goto` starting and the waiter attaching — a race Firefox hits after a
 * save-triggered refresh of the same URL.
 */
async function gotoParametersPage(page: Page, itemId: string): Promise<void> {
  const itemGet = page.waitForResponse(resp =>
    resp.request().method() === 'GET'
    && resp.url() === `${apiUrl}/items/${itemId}`
    && resp.ok());
  await Promise.all([
    page.goto(`a/${itemId};p=${rootItemId};pa=0/parameters`),
    itemGet,
  ]);
}

test.beforeEach(async ({ page }) => {
  await initAsTesterUser(page);
});

test.afterEach(({ deleteItem }) => {});

test('checks edit parameters - thumbnail url', async ({ page, createItem, itemContentPage }, use) => {
  // createItem + 3 page loads + 3 saves + deleteItem teardown (counted in the same budget)
  // can exceed the 30s default on Firefox CI even when nothing is stuck. `slow()` makes it 90s.
  test.slow();
  if (!createItem) throw new Error('The item is not created');
  const thumbnailUrlLocator = page.locator('div').filter({ hasText: /^Thumbnail url$/ });
  const thumbnailInputLocator = thumbnailUrlLocator.locator('input');

  await gotoParametersPage(page, createItem.itemId);
  await expect.soft(page.getByRole('heading', { name: 'Display' })).toBeVisible();

  await test.step('Fill thumbnail url', async () => {
    await expect.soft(thumbnailUrlLocator).toBeVisible();
    await expect.soft(thumbnailInputLocator).toBeVisible();
    await thumbnailInputLocator.fill(testThumbnailUrl);
  });

  await test.step('Save thumbnail url and check saved value', async () => {
    const itemPut = page.waitForResponse(resp =>
      resp.request().method() === 'PUT'
      && resp.url() === `${apiUrl}/items/${createItem.itemId}`
      && resp.ok());
    const [ putResponse ] = await Promise.all([
      itemPut,
      itemContentPage.saveChanges(),
    ]);
    // Read the body after the response: Firefox can expose a null postData inside the predicate.
    expect.soft(putResponse.request().postData() ?? '').toContain('"thumbnail_url"');
    await expect.soft(thumbnailInputLocator).toHaveValue(testThumbnailUrl);
  });

  await test.step('Switch lang to fr and check that the value still displayed', async () => {
    await page.getByRole('button', { name: 'Translate' }).click();
    await page.getByTestId('lang-tab-add-fr').click();
    await page.getByTestId('lang-panel-fr').getByTestId('item-strings-title')
      .locator('alg-input').getByRole('textbox').fill('Title (fr)');
    await page.getByTestId('lang-tab-fr').click();
    await expect.soft(thumbnailUrlLocator).toBeVisible();
    await expect.soft(thumbnailInputLocator).toHaveValue(testThumbnailUrl);
    await itemContentPage.saveChanges();
  });

  await test.step('Fill another thumbnail url with fr as default', async () => {
    await expect.soft(thumbnailUrlLocator).toBeVisible();
    await expect.soft(thumbnailInputLocator).toBeVisible();
    await thumbnailInputLocator.fill(secondTestThumbnailUrl);
  });

  await test.step('Save thumbnail url and check saved value on en version', async () => {
    await page.getByTestId('lang-tab-en').click();
    const itemPut = page.waitForResponse(resp =>
      resp.request().method() === 'PUT'
      && resp.url() === `${apiUrl}/items/${createItem.itemId}`
      && resp.ok());
    const [ putResponse ] = await Promise.all([
      itemPut,
      itemContentPage.saveChanges(),
    ]);
    expect.soft(putResponse.request().postData() ?? '').toContain('"thumbnail_url"');
    await expect.soft(thumbnailInputLocator).toHaveValue(secondTestThumbnailUrl);
    await gotoParametersPage(page, createItem.itemId);
    await expect.soft(thumbnailUrlLocator).toBeVisible();
    await expect.soft(thumbnailInputLocator).toHaveValue(secondTestThumbnailUrl);
  });

  await test.step('Clearing the thumbnail clears display_settings', async () => {
    // Wait for the response (not request): Firefox often exposes postData only after the
    // request has been sent, so a waitForRequest predicate that reads the body can miss the PUT.
    const clearItemPut = page.waitForResponse(resp =>
      resp.request().method() === 'PUT'
      && resp.url() === `${apiUrl}/items/${createItem.itemId}`
      && resp.ok());

    await thumbnailInputLocator.fill('');
    const [ clearResponse ] = await Promise.all([
      clearItemPut,
      itemContentPage.saveChanges(),
    ]);
    const clearBody = clearResponse.request().postData() ?? '';
    expect.soft(clearBody).toContain('"display_settings":{}');
    expect.soft(clearBody).not.toContain('thumbnail_url');

    await gotoParametersPage(page, createItem.itemId);
    await expect.soft(thumbnailUrlLocator).toBeVisible();
    await expect.soft(thumbnailInputLocator).toHaveValue('');
  });

});
