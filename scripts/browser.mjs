import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { startServer } from './serve-dist.mjs';

const candidates = [
  process.env.BROWSER_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

export const storageKey = 'neutronlab.progress.v1';

export async function openLab() {
  const executablePath = candidates.find((file) => file && existsSync(file));
  if (!executablePath) throw new Error('Chrome was not found. Set BROWSER_PATH.');
  const { server, url } = await startServer();
  const browser = await chromium.launch({
    executablePath,
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const close = async () => {
    await browser.close();
    server.close();
  };
  return { browser, url, close };
}

export async function newPage(browser, options = {}) {
  const { language = 'en', progress, ...rest } = options;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...rest });
  const state = JSON.stringify(progress ?? { language, last: null, records: {} });
  await context.addInitScript(
    ([key, value]) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem(key, value);
        sessionStorage.setItem('seeded', 'yes');
      }
    },
    [storageKey, state],
  );
  const page = await context.newPage();
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text().slice(0, 300));
  });
  page.on('pageerror', (error) => problems.push(error.message));
  return { page, context, problems };
}

export async function replaceCode(page, code) {
  await page.locator('.cm-content').click();
  await page.keyboard.press('Control+A');
  await page.keyboard.insertText(code);
}

export async function openPage(page, url, route) {
  await page.goto(`${url}#/${route}`);
  await page.locator(`html[data-page="${route}"]`).waitFor();
  await page.locator('h1').first().waitFor();
}

export const engineReady = (page) =>
  page.locator('.engine[data-state="ready"]').waitFor({ timeout: 60_000 });

export async function runTests(tests) {
  const started = performance.now();
  const lab = await openLab();
  let failed = 0;
  const filter = new RegExp(process.argv[2] ?? '.');
  const queue = Object.entries(tests).filter(([name]) => filter.test(name));
  const total = queue.length;
  const work = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const [name, test] = item;
      try {
        await test(lab);
        console.log(`PASS ${name}`);
      } catch (error) {
        failed += 1;
        console.log(`FAIL ${name}\n     ${String(error.message).split('\n').slice(0, 6).join('\n     ')}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));
  await lab.close();
  const seconds = ((performance.now() - started) / 1000).toFixed(0);
  console.log(`${total - failed}/${total} passed in ${seconds} s`);
  process.exit(failed > 0 ? 1 : 0);
}

export function assert(condition, message) {
  if (!condition) throw new Error(message);
}
