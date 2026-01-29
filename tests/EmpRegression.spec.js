import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ESM-safe __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Screenshot folder
const screenshotDir = path.join(process.cwd(), 'screenshots');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir);
}

// Helper to take screenshots after element appears
async function safeScreenshot(page, { path, waitForSelector, timeout = 60000 }) {
  if (waitForSelector) {
    if (typeof waitForSelector === 'string') {
      await page.locator(waitForSelector).first().waitFor({ state: 'visible', timeout });
    } else {
      // locator object
      await waitForSelector.waitFor({ state: 'visible', timeout });
    }
  }
  await page.waitForTimeout(700); 
  await page.screenshot({ path, fullPage: true });
}

test.only('Employer Regression', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  // Launch and Login
  await page.goto('https://frontend-staging.impacteers-club.com/');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await page.getByRole('menuitem').nth(1).click();
  await page.getByText('Log In', { exact: true }).click();

  await page.locator('#email').fill('employer@tisteps.co');
  await page.locator('#password').fill('Admin@123');
  await page.locator("button[type='submit']").click();

  // Wait for login redirect & network idle
  //await page.waitForLoadState('networkidle');

  // Disable animations
  await page.addStyleTag({
    content: `* { animation: none !important; transition: none !important; }`,
  });

  // After login screenshot
  await safeScreenshot(page, {
    path: path.join(screenshotDir, '01-after-login.png'),
    waitForSelector: 'text=Company'
  });

  //Company Page 
  await Promise.all([
    page.waitForResponse(res => res.url().includes('/company') && res.status() === 200),
    page.getByText('Company', { exact: true }).click()
  ]);

  await safeScreenshot(page, {
    path: path.join(screenshotDir, '02-company-page.png'),
    waitForSelector: 'text=Company'
  });

//Jobs Page
await page.getByText('Jobs', { exact: true }).click();

// Wait for search box to appear
const searchBox = page.getByRole('textbox', { name: /search by role/i });
await searchBox.waitFor({ state: 'visible', timeout: 50000 });

// Screenshot before search
await page.screenshot({
  path: path.join(screenshotDir, '03-jobs-page.png'),
  fullPage: true
});

// Type search text (auto search)
await searchBox.fill('Test Engineer');

// wait for UI to update
await page.waitForTimeout(2500);

// Screenshot after search results appear
await page.screenshot({
  path: path.join(screenshotDir, '04-search-role.png'),
  fullPage: true
});

  // Talent Pool
await Promise.all([
  page.waitForURL(/talent/i),     
  page.getByText('Talent pool', { exact: true }).click()
]);

// SPA + API render
await page.waitForTimeout(2500);

// Take screenshot after navigation settles
await page.screenshot({
  path: path.join(screenshotDir, '05-talent-pool.png'),
  fullPage: true
});

  // Community
  await page.getByText('Community', { exact: true }).click();
  await page.locator('body').waitFor({ state: 'visible', timeout: 60000 });

  await safeScreenshot(page, {
    path: path.join(screenshotDir, '06-community.png'),
    waitForSelector: 'text=Community'
  });

  // Chat
const chatIcon = page.locator(
  "//a[@href='/employer/chat']//div[contains(@class,'tw-cursor-pointer')]//*[name()='svg']"
);

await chatIcon.waitFor({ state: 'visible', timeout: 30000 });

await Promise.all([
  page.waitForURL(/\/employer\/chat/, { timeout: 30000 }),
  chatIcon.click()
]);

// wait for SPA + async rendering to settle
//await page.waitForLoadState('networkidle');

// small buffer ONLY after network idle (safe)
await page.waitForTimeout(1000);

await page.screenshot({
  path: path.join(screenshotDir, '07-chat.png'),
  fullPage: true
});

  // Notifications
  const notificationIcon = page.locator("a[href*='notification']");
await notificationIcon.waitFor({ state: 'visible', timeout: 30000 });

// Click notifications
await notificationIcon.click();

// notification list load
await page.waitForTimeout(2500);

// Take screenshot
await page.screenshot({
  path: path.join(screenshotDir, '08-notifications.png'),
  fullPage: true
});
// Profile
const profileIcon = page.locator('img.object-fit-cover.tw-rounded.tw-rounded-full.tw-w-10.tw-h-10.tw-object-cover');
await profileIcon.waitFor({ state: 'visible', timeout: 30000 });

await profileIcon.click();

await page.screenshot({
  path: path.join(screenshotDir, '09-profile.png'),
  fullPage: true
});

});

