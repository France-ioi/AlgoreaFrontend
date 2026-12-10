import { expect, test } from 'e2e/common/fixture';
import { initAsTesterUser } from 'e2e/helpers/e2e_auth';
import { apiUrl } from 'e2e/helpers/e2e_http';
import { rootItemId } from 'e2e/items/create-item-fixture';
import { Locator, Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await initAsTesterUser(page);
});

test.afterEach(({ deleteItem }) => {
  if (!deleteItem) throw new Error('Unexpected: missed deleted item data');
});

function isNavigationAbortError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /NS_BINDING_ABORTED|interrupted by another navigation/i.test(msg);
}

/** Include `a=0` so currentResult (and thus the description field) is available without a slow pa→a rewrite. */
function parametersUrl(itemId: string): string {
  return `a/${itemId};p=${rootItemId};a=0;pa=0/parameters`;
}

/**
 * Navigate to parameters and gate on item-specific URL + editable form fields.
 * Do not waitForResponse(GET): a pending waiter can reject unhandled if goto stalls/aborts,
 * and cached GETs may never appear on the wire after a save-triggered refresh.
 */
async function gotoParametersPage(page: Page, itemId: string): Promise<void> {
  const url = parametersUrl(itemId);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  } catch (err) {
    if (!isNavigationAbortError(err)) throw err;
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  }
  await expect(page).toHaveURL(new RegExp(`/a/${itemId}[^/]*/parameters`));
  await expectDefaultEnglishPanelReady(page);
}

function stringsPanel(page: Page, languageTag: string): Locator {
  return page.getByTestId(`lang-panel-${languageTag}`);
}

function titleInput(panel: Locator): Locator {
  return panel.getByTestId('item-strings-title').locator('alg-input').getByRole('textbox');
}

function subtitleInput(panel: Locator): Locator {
  return panel.getByTestId('item-strings-subtitle').locator('alg-input').getByRole('textbox');
}

function descriptionInput(panel: Locator): Locator {
  return panel.getByTestId('item-strings-description').locator('textarea');
}

/** Hard readiness gate: active tab selected and editable controls (incl. description) present. */
async function expectLanguagePanelReady(page: Page, languageTag: string): Promise<void> {
  const tab = page.getByTestId(`lang-tab-${languageTag}`);
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  const panel = stringsPanel(page, languageTag);
  // Lazy-loaded tabs show a spinner before the form mounts.
  await expect(panel.getByTestId('lang-tab-loading')).toHaveCount(0);
  await expect(titleInput(panel)).toBeEditable();
  await expect(subtitleInput(panel)).toBeEditable();
  // Description only mounts once an attempt result exists for non-Task items.
  await expect(descriptionInput(panel)).toBeEditable();
}

/**
 * Single-language (pre-Translate) panel: no lang tabs yet.
 * Title/subtitle gate navigation readiness; description is re-checked before any description fill
 * via expectLanguagePanelReady / fillActivePanel callers that need it.
 */
async function expectDefaultEnglishPanelReady(page: Page): Promise<void> {
  const panel = stringsPanel(page, 'en');
  await expect(titleInput(panel)).toBeEditable();
  await expect(subtitleInput(panel)).toBeEditable();
}

async function selectLanguageTab(page: Page, languageTag: string): Promise<void> {
  const tab = page.getByTestId(`lang-tab-${languageTag}`);
  if (await tab.getAttribute('aria-selected') !== 'true') {
    await tab.click();
  }
  await expectLanguagePanelReady(page, languageTag);
}

async function openTabsAndAddFrench(page: Page, itemContentPage: { dismissVisibleToasts: () => Promise<void> }): Promise<void> {
  // Toast overlays from prior saves intercept clicks on Firefox; dismiss before Translate.
  await itemContentPage.dismissVisibleToasts();
  await page.getByRole('button', { name: 'Translate' }).click();
  await page.getByTestId('lang-tab-add-fr').click();
  await expect(page.getByTestId('lang-tab-fr')).toBeVisible();
  await expectLanguagePanelReady(page, 'fr');
}

async function fillActivePanel(page: Page, languageTag: string, values: {
  title: string,
  subtitle: string,
  description: string,
}): Promise<void> {
  const panel = stringsPanel(page, languageTag);
  await expect(descriptionInput(panel)).toBeEditable();
  await titleInput(panel).fill(values.title);
  await subtitleInput(panel).fill(values.subtitle);
  await descriptionInput(panel).fill(values.description);
}

async function fillLanguageStrings(page: Page, languageTag: string, values: {
  title: string,
  subtitle: string,
  description: string,
}): Promise<void> {
  await selectLanguageTab(page, languageTag);
  await fillActivePanel(page, languageTag, values);
}

async function expectLanguageStrings(page: Page, languageTag: string, values: {
  title: string,
  subtitle: string,
  description: string,
}): Promise<void> {
  await selectLanguageTab(page, languageTag);
  const panel = stringsPanel(page, languageTag);
  await expect(titleInput(panel)).toHaveValue(values.title);
  await expect(subtitleInput(panel)).toHaveValue(values.subtitle);
  await expect(descriptionInput(panel)).toHaveValue(values.description);
}

function requestBodyIncludes(resp: { request: () => { postData: () => string | null } }, value: string): boolean {
  // Read after the response: Firefox can expose a null postData inside wait predicates.
  return (resp.request().postData() ?? '').includes(value);
}

test('checks item edit strings', async ({ page, createItem, itemContentPage, request }) => {
  // createItem (API) + parameters load under the shared E2E root + cancel/validate/save/verify
  // routinely approaches or exceeds the 30s default on Firefox (left-nav cost), even after
  // dropping toast appear+disappear waits. Same rationale as item-parameters-thumbnail-url (PR #2394).
  test.slow();
  if (!createItem) throw new Error('The item is not created');

  const translateCtaLocator = page.getByRole('button', { name: 'Translate' });
  const saveBtnLocator = page.getByRole('button', { name: 'Save' });
  // Keep the E2E_Item_<timestamp> cleanup prefix so a failed teardown can still be swept by title.
  const enValues = {
    title: `${createItem.itemName} (en)`,
    subtitle: 'Subtitle (en)',
    description: 'Description (en)',
  };
  const frValues = {
    title: `${createItem.itemName} (fr)`,
    subtitle: 'Subtitle (fr)',
    description: 'Description (fr)',
  };

  await gotoParametersPage(page, createItem.itemId);

  await test.step('Checks the new item with no other translates is displayed', async () => {
    await expectDefaultEnglishPanelReady(page);
    await expect(translateCtaLocator).toBeVisible();
  });

  await test.step('Add French translation section', async () => {
    await openTabsAndAddFrench(page, itemContentPage);
  });

  await test.step('Fill translation data and check cancel restores English-only state', async () => {
    // Dirty both languages so Cancel must restore the original English title and drop French.
    await titleInput(stringsPanel(page, 'fr')).fill(frValues.title);
    await selectLanguageTab(page, 'en');
    await titleInput(stringsPanel(page, 'en')).fill(enValues.title);

    await itemContentPage.cancelChanges();
    await expect(saveBtnLocator).not.toBeVisible();

    await expect(titleInput(stringsPanel(page, 'en'))).toHaveValue(createItem.itemName);
    await expect(translateCtaLocator).toBeVisible();
    await expect(page.getByTestId('lang-tab-fr')).not.toBeVisible();
  });

  await test.step('Add French translation section again', async () => {
    await openTabsAndAddFrench(page, itemContentPage);
  });

  await test.step('Empty French title blocks saving', async () => {
    const requiredTitleError = stringsPanel(page, 'fr').getByTestId('item-strings-title').locator('alg-input')
      .getByText('This field is required');
    await expect(page.getByTestId('lang-tab-fr')).toHaveAttribute('aria-selected', 'true');
    await expect(requiredTitleError).toBeVisible();

    await expect(saveBtnLocator).toBeVisible();
    await expect(saveBtnLocator).toBeEnabled();
    // Assert the validation toast appears, then dismiss it immediately (do not wait for the 5s
    // auto-dismiss — that timer races the test budget on Firefox). Field error + dirty save bar
    // prove the save was blocked even if the toast is slow.
    const validationToast = page.locator('alg-toast-messages').getByText('You need to solve all the');
    await Promise.all([
      expect(validationToast).toBeVisible({ timeout: 10_000 }),
      saveBtnLocator.click(),
    ]);
    await itemContentPage.dismissVisibleToasts();

    await expect(requiredTitleError).toBeVisible();
    await expect(saveBtnLocator).toBeVisible();
    await expect(saveBtnLocator).toBeEnabled();
  });

  await test.step('Fill English and French strings and save', async () => {
    // French is already the active (invalid) tab — fill it first to avoid an extra tab switch.
    await fillActivePanel(page, 'fr', frValues);
    await fillLanguageStrings(page, 'en', enValues);

    // French create runs before English update in the save pipeline.
    const frenchPut = page.waitForResponse(resp =>
      resp.request().method() === 'PUT'
      && resp.url() === `${apiUrl}/items/${createItem.itemId}/strings/fr`
      && resp.ok());
    const englishPut = page.waitForResponse(resp =>
      resp.request().method() === 'PUT'
      && resp.url() === `${apiUrl}/items/${createItem.itemId}/strings/en`
      && resp.ok());

    const [ frenchResp, englishResp ] = await Promise.all([
      frenchPut,
      englishPut,
      itemContentPage.saveChanges(),
    ]);
    expect(requestBodyIncludes(frenchResp, frValues.title)).toBe(true);
    expect(requestBodyIncludes(englishResp, enValues.title)).toBe(true);
    await expect(saveBtnLocator).not.toBeVisible();
  });

  await test.step('Verify saved English and French values', async () => {
    // In-page form sync after save + PUT body checks above. Avoid reload/goto: post-save item
    // refresh + left-nav reload race on Firefox and burn the remaining budget on the E2E root.
    await expect(page.getByTestId('lang-tab-en')).toBeVisible();
    await expect(page.getByTestId('lang-tab-fr')).toBeVisible();
    await expectLanguageStrings(page, 'en', enValues);
    await expectLanguageStrings(page, 'fr', frValues);

    // Extra persistence proof without a browser reload: GET each locale from the API.
    const token = process.env.E2E_TESTERUSER_TOKEN;
    if (!token) throw new Error('a key for the tester user should be provided in "E2E_TESTERUSER_TOKEN" env var');
    for (const [ tag, values ] of [
      [ 'en', enValues ],
      [ 'fr', frValues ],
    ] as const) {
      const response = await request.get(`${apiUrl}/items/${createItem.itemId}?language_tag=${tag}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(response.ok(), `GET strings ${tag} failed: ${ response.status() }`).toBeTruthy();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const json: { string?: { title?: string, subtitle?: string | null, description?: string | null } } = await response.json();
      expect(json.string?.title).toBe(values.title);
      expect(json.string?.subtitle ?? '').toBe(values.subtitle);
      expect(json.string?.description ?? '').toBe(values.description);
    }
  });
});
