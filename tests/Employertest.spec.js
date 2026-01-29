import { test, expect } from '@playwright/test';

const isBaselineRun = !!process.env.UPDATE_SNAPSHOTS;

// Utility to generate dynamic job titles
function generateJobTitle() {
  const titles = [
    "Software Engineer",
    "Full Stack Developer",
    "Backend Developer",
    "Frontend Developer",
    "DevOps Engineer",
    "QA Automation Engineer",
    "HR Manager"
  ];
  const randomIndex = Math.floor(Math.random() * titles.length);
  const experience = Math.floor(Math.random() * 5) + 3; // 3-7 years experience
  return `${titles[randomIndex]} with ${experience}+ years experience`;
}

// Utility to generate dynamic job description
function generateDynamicJobDescription() {
  const skills = [
    "Java, Spring Boot, Microservices",
    "JavaScript, React, Node.js",
    "Python, Django, REST API",
    "AWS, Docker, Kubernetes",
    "Selenium, Playwright, TestNG",
    "Google Sheets,Microsoft Office,Excel"
  ];
  const randomSkillIndex = Math.floor(Math.random() * skills.length);
  const salary = `${Math.floor(Math.random() * 5) + 10}–${Math.floor(Math.random() * 5) + 15} LPA`;
  
  return `
Looking for a ${generateJobTitle()}.
Required skills include ${skills[randomSkillIndex]}.
Salary range: ${salary}.
Job Type: Remote.
Auto-generated on: ${new Date().toLocaleString()}
Ref ID: ${Math.floor(Math.random() * 10000)}
`;
}

test('Dynamic Job Posting Test', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  const dynamicJobTitle = generateJobTitle();
  const dynamicJobDescription = generateDynamicJobDescription();


        await page.goto('https://frontend-staging.impacteers-club.com/');
        await page.locator("button[class='tw-bg-white tw-text-[#2D2E2D] tw-text-t9 tw-py-[6px] tw-px-[16px] md:tw-py-[14px] md:tw-px-[32px] tw-rounded-[32px]']").click();
        await page.getByRole("menuitem").nth(1).click();

        await page.locator(".text-primary.cursor-pointer").click();
        await page.locator("#email").fill("employer@tisteps.co");
        await page.locator("#password").fill("Admin@123");
        await page.locator("button[type='submit']").click();

        await page.getByText('Jobs', { exact: true }).waitFor({ state: 'visible', timeout: 15000 });

        await page.getByText('Jobs', { exact: true }).click();
        const postJobButton = page.getByRole('button', { name: /post job/i });
        await expect(postJobButton).toBeVisible({ timeout: 15000 });
        await postJobButton.click();

        const postJobDialog = page.locator('[role="dialog"]');

// Wait until the dialog container is visible
await expect(postJobDialog).toBeVisible({ timeout: 30000 });

// Disable animations/transitions for screenshots
await page.addStyleTag({
  content: `
    * {
      animation: none !important;
      transition: none !important;
    }
  `,
});


if (!isBaselineRun) {
  await expect(postJobDialog).toHaveScreenshot(
    'post-job-form.png',
    { timeout: 15000 }
  );
 }

        await page.getByText('Generate with AI', { exact: true }).click();
        console.log('Dynamic Job Description:\n', dynamicJobDescription);
        await page.locator('[name="text"]').fill(dynamicJobDescription);
        const jobDescriptionField = page.locator('[name="text"]');

        if (!isBaselineRun) {
  await expect(jobDescriptionField).toHaveScreenshot(
    'job-description.png',
    {
      mask: [
        page.locator('text=Auto-generated on'),
        page.locator('text=Ref ID'),
        page.locator('[name="title"]')
      ],
      maxDiffPixelRatio: 0.02
    }
  );
}

// Visual validation (safe now)
//if (!isBaselineRun) {
  //await expect(postJobDialog).toHaveScreenshot(
    //'job-preview.png',
   // { maxDiffPixelRatio: 0.03 }
 // );
//}


        await page.getByRole('button', { name: 'Review & Post' }).click();
        await page.getByRole('button', { name: 'Post job' }).click();
        const successToast = page.locator('[role="alert"], .toast-success');

await successToast.waitFor({ state: 'visible', timeout: 10000 });

if (!isBaselineRun) {
  await expect(successToast).toHaveScreenshot(
    'job-post-success.png',
    { maxDiffPixelRatio: 0.03 }
  );
}

        if (!process.env.CI) {
  await page.pause();
}

 });