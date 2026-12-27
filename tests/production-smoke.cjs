const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') failures.push(message.text());
  });

  const response = await page.goto(
    process.env.SMOKE_URL || 'https://vexoriant-pcb-studio.vercel.app',
    { waitUntil: 'networkidle', timeout: 60000 }
  );
  if (!response || response.status() !== 200) throw new Error(`PCB Studio returned HTTP ${response?.status()}`);

  await page.locator('h1').filter({ hasText: 'Build something' }).waitFor();
  const accountButton = page.getByRole('button', { name: /sign in or sign up/i });
  await accountButton.click();
  const accountDialog = page.locator('.modal-backdrop');
  await accountDialog.waitFor();
  if (!(await accountDialog.innerText()).includes('VEXORIANT ACCOUNT')) {
    throw new Error('Account dialog did not open.');
  }
  await accountDialog.getByRole('button', { name: 'Cancel' }).click();

  await page.getByRole('button', { name: /new project/i }).first().click();
  const projectDialog = page.locator('.modal-backdrop');
  await projectDialog.waitFor();
  if (!(await projectDialog.innerText()).includes('Create a project')) {
    throw new Error('New-project dialog did not open.');
  }
  await projectDialog.getByRole('button', { name: 'Cancel' }).click();

  const visual = await page.evaluate(() => ({
    viewportFits: document.documentElement.scrollWidth <= window.innerWidth,
    runningAnimations: [...document.querySelectorAll('*')].filter(element => {
      const style = getComputedStyle(element);
      return style.animationName !== 'none' && style.animationPlayState === 'running';
    }).length
  }));
  if (!visual.viewportFits) throw new Error('Desktop layout overflows horizontally.');
  if (visual.runningAnimations < 1) throw new Error('Expected ambient motion animations were not active.');
  if (failures.length) throw new Error(`Browser errors: ${failures.join(' | ')}`);

  console.log(JSON.stringify({ status: 'passed', http: response.status(), ...visual, interactions: ['account dialog', 'new project dialog'] }, null, 2));
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
