import { assert, engineReady, newPage, replaceCode, runTests } from './browser.mjs';

async function open(browser, url, lesson = 'loops', options = {}) {
  const lab = await newPage(browser, options);
  await lab.page.goto(`${url}#/learn/${lesson}`);
  return lab;
}

const runButton = (page) => page.getByRole('button', { name: 'Run code' });

async function stillWorks(page) {
  await engineReady(page);
  await replaceCode(page, 'print("alive", 6 * 7)');
  await runButton(page).click();
  await page.locator('.terminal pre', { hasText: 'alive 42' }).waitFor({ timeout: 45_000 });
}

const tests = {
  'an endless loop can be stopped': async ({ browser, url }) => {
    const { page } = await open(browser, url);
    await engineReady(page);
    await replaceCode(page, 'while True:\n    pass');
    await runButton(page).click();
    await page.locator('.engine[data-state="running"]').waitFor();
    await page.getByRole('button', { name: 'Stop' }).click();
    await page.getByText('Python has been restarted').waitFor();
    await stillWorks(page);
  },

  'an endless loop stops by itself': async ({ browser, url }) => {
    const { page } = await newPage(browser);
    await page.clock.install();
    await page.goto(`${url}#/learn/loops`);
    await page.clock.resume();
    await engineReady(page);
    await replaceCode(page, 'while True:\n    pass');
    await runButton(page).click();
    await page.locator('.engine[data-state="running"]').waitFor();
    await page.clock.fastForward(46_000);
    await page.getByText('Stopped after 45 seconds').waitFor();
    await stillWorks(page);
  },

  'a flood of output does not freeze the page': async ({ browser, url }) => {
    const { page } = await open(browser, url);
    await engineReady(page);
    await replaceCode(page, 'for i in range(200000):\n    print("x" * 80)');
    await runButton(page).click();
    await page.locator('.checks').waitFor({ timeout: 45_000 });
    const length = (await page.locator('.terminal pre').innerText()).length;
    assert(length < 25_000, `the terminal holds ${length} characters`);
    await stillWorks(page);
  },

  'running out of memory is survivable': async ({ browser, url }) => {
    const { page } = await open(browser, url);
    await engineReady(page);
    await replaceCode(page, 'blocks = []\nwhile True:\n    blocks.append(bytes(200_000_000))');
    await runButton(page).click();
    await page.locator('.problems li, .status .notice').first().waitFor({ timeout: 45_000 });
    await stillWorks(page);
  },

  'deep recursion is survivable': async ({ browser, url }) => {
    const { page } = await open(browser, url);
    await engineReady(page);
    await replaceCode(page, 'def f(n):\n    return f(n + 1)\n\nf(0)');
    await runButton(page).click();
    await page.locator('.problems li, .status .notice').first().waitFor({ timeout: 45_000 });
    await stillWorks(page);
  },

  'Python failing to load offers a retry': async ({ browser, url }) => {
    const { page, context } = await newPage(browser);
    await context.route('**/pyodide.asm.wasm', (route) => route.abort());
    await page.goto(`${url}#/learn/loops`);
    await page.getByRole('button', { name: 'Try again' }).waitFor({ timeout: 45_000 });
    await context.unroute('**/pyodide.asm.wasm');
    await page.getByRole('button', { name: 'Try again' }).click();
    await stillWorks(page);
  },

  'a missing model file is reported': async ({ browser, url }) => {
    const { page, context } = await newPage(browser);
    await context.route('**/models/**', (route) => route.fulfill({ status: 503 }));
    await page.goto(`${url}#/learn/pipeline`);
    await engineReady(page);
    await runButton(page).click();
    await page.getByText('Python stopped unexpectedly').waitFor({ timeout: 45_000 });
    await stillWorks(page);
  },

  'a corrupted library is rejected': async ({ browser, url }) => {
    const { page, context } = await newPage(browser);
    await context.route('**/pandas-*.whl', async (route) => {
      const response = await route.fetch();
      const body = Buffer.from(await response.body());
      body[Math.floor(body.length / 2)] ^= 255;
      await route.fulfill({ response, body });
    });
    await page.goto(`${url}#/learn/dataframe`);
    await engineReady(page);
    await runButton(page).click();
    await page.locator('.problems li, .status .notice').first().waitFor({ timeout: 45_000 });
    assert(!(await page.locator('.checks').count()), 'the changed library was used');
  },

  'going offline after loading keeps Python alive': async ({ browser, url }) => {
    const { page, context } = await open(browser, url);
    await engineReady(page);
    await context.setOffline(true);
    await stillWorks(page);
  },

  'blocked storage shows a warning': async ({ browser, url }) => {
    const { page, context } = await newPage(browser);
    await context.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    await page.goto(`${url}#/learn/loops`);
    await page.getByText('This browser is blocking storage').waitFor();
    await stillWorks(page);
  },

  'leaving during a run does not break the next lesson': async ({ browser, url }) => {
    const { page, problems } = await open(browser, url, 'boosting');
    await engineReady(page);
    await runButton(page).click();
    for (const id of ['knn', 'pca', 'kmeans', 'split', 'loops']) {
      await page.evaluate((hash) => { window.location.hash = hash; }, `#/learn/${id}`);
      await page.waitForTimeout(120);
    }
    await stillWorks(page);
    assert(problems.length === 0, problems.join('\n'));
  },

  'the home page works without WebGL': async ({ browser, url }) => {
    const { page, context } = await newPage(browser);
    await context.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto(url);
    await page.getByRole('link', { name: 'Start', exact: true }).click();
    await page.getByRole('heading', { name: 'Learning path' }).waitFor();
  },
};

await runTests(tests);
