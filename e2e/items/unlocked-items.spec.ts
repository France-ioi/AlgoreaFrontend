import { test, expect } from 'e2e/items/fixture';
import { initAsTesterUser } from 'e2e/helpers/e2e_auth';

test('check unlocked items and navigate to first one', async ({ page }) => {
  await page.goto('a/2004936693550411739;p=4702,7528142386663912287,7523720120450464843;pa=0');
  await expect.soft(page.getByTestId('item-title').getByText('Long text task (opentezos-like)')).toBeVisible();
  await expect.soft(page.frameLocator('iFrame').getByText('A brief history of blockchain')).toBeVisible();
  const mainContentWrapperLocator = page.getByTestId('main-content-wrapper');
  await expect.soft(mainContentWrapperLocator).toBeVisible();
  await mainContentWrapperLocator.evaluate(node =>
    node.scrollBy({ top: node.scrollHeight })
  );
  await expect.soft(page.locator('cdk-nested-tree-node').getByText('Long text task (opentezos-like)')).toBeVisible();
  await expect.soft(page.getByText('Unlocked content')).toBeVisible();
  const firstUnlockedItem = page.getByText('Chapter unlocked by other tasks');
  await expect.soft(firstUnlockedItem).toBeVisible();
  await firstUnlockedItem.click();
  await expect.soft(page.getByTestId('item-title').getByText('Chapter unlocked by other tasks')).toBeVisible();
});

test('check unlocked items and stay on current task', async ({ page }) => {
  await page.goto('a/2004936693550411739;p=4702,7528142386663912287,7523720120450464843;pa=0');
  const itemTitleLocator = page.getByTestId('item-title').getByText('Long text task (opentezos-like)');
  await expect.soft(itemTitleLocator).toBeVisible();
  await expect.soft(page.frameLocator('iFrame').getByText('A brief history of blockchain')).toBeVisible();
  const mainContentWrapperLocator = page.getByTestId('main-content-wrapper');
  await expect.soft(mainContentWrapperLocator).toBeVisible();
  await mainContentWrapperLocator.evaluate(node =>
    node.scrollBy({ top: node.scrollHeight })
  );
  await expect.soft(page.locator('cdk-nested-tree-node').getByText('Long text task (opentezos-like)')).toBeVisible();
  await expect.soft(page.getByText('Unlocked content')).toBeVisible();
  const continueBtnLocator = page.getByText('Continue on the current content');
  await expect.soft(continueBtnLocator).toBeVisible();
  await continueBtnLocator.click();
  await expect.soft(itemTitleLocator).toBeVisible();
});

test('unlocks dependent chapter after a fresh temp user grades the task', async ({ page }) => {
  // No forced token: Playwright's new context lets the app create a temp user who has not unlocked yet.
  await page.goto('a/5515805070397494516;p=4702,7528142386663912287,944619266928306927,4120671243898027313/task/task');
  await expect.soft(page.getByTestId('item-title').getByText('Test static task (with open urls)')).toBeVisible();
  const taskFrame = page.frameLocator('iFrame');
  const gradeInput = taskFrame.locator('input[name="grade"]');
  await expect(gradeInput).toBeVisible();
  await gradeInput.fill('100');
  const saveGradeResponse = page.waitForResponse(response =>
    response.url().includes('/items/save-grade') && response.request().method() === 'POST'
  );
  await taskFrame.getByRole('link', { name: 'platform.validate(\'done\')' }).click();
  const saveGradeBody = await (await saveGradeResponse).json();
  // The parent chapter unlocks the dependent chapter, so save-grade itself reports no direct unlock.
  expect(saveGradeBody.data.unlocked_items).toEqual([]);
  await expect(page.getByText('Unlocked content')).toBeVisible();
  await expect(page.locator('alg-unlocked-items-modal').getByText('Chapter with a prerequisite')).toBeVisible();
});

test('check chapter is locked message for temp user', async ({ page, itemContentPage }) => {
  await page.goto('a/457754150968902848;p=4702,7528142386663912287,944619266928306927;pa=0');
  const itemTitleLocator = page.getByTestId('item-title').getByText('Chapter unlocked by other tasks');
  await expect.soft(itemTitleLocator).toBeVisible();
  await itemContentPage.checksIsChapterLockedMessageVisible();
});

test('check chapter is locked message for auth user', async ({ page, itemContentPage }) => {
  await initAsTesterUser(page);
  await page.goto('a/457754150968902848;p=4702,7528142386663912287,944619266928306927;pa=0');
  const itemTitleLocator = page.getByTestId('item-title').getByText('Chapter unlocked by other tasks');
  await expect.soft(itemTitleLocator).toBeVisible();
  await itemContentPage.checksIsChapterLockedMessageVisible();
});

test('check the temp user is not connected to activity', async ({ page, itemContentPage }) => {
  await page.goto('a/6747343693587333585;p=4702,7528142386663912287,944619266928306927;pa=0');
  const itemTitleLocator = page.getByTestId('item-title').getByText('Non-visible task');
  await expect.soft(itemTitleLocator).toBeVisible();
  await itemContentPage.checksIsLoginWallVisible();
});

test('check the auth user has no access rights to activity', async ({ page, itemContentPage }) => {
  await initAsTesterUser(page);
  await page.goto('a/6747343693587333585;p=4702,7528142386663912287,944619266928306927;pa=0');
  const itemTitleLocator = page.getByTestId('item-title').getByText('Non-visible task');
  await expect.soft(itemTitleLocator).toBeVisible();
  await itemContentPage.checksTaskNoAccessMessageIsVisible();
});
