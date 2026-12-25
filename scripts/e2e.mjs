import { mkdir } from 'node:fs/promises';
import { assert, engineReady, newPage, openPage, replaceCode, runTests, storageKey } from './browser.mjs';

const output = 'test-output/scenes';
await mkdir(output, { recursive: true });

const indonesian = /\b(yang|dan|untuk|dengan|dari|adalah|tidak|belum|kamu|kode|baris|jalankan|mulai|riwayat|tantangan|beranda|pelajaran|petunjuk|tugas|selesai)\b/i;
const english = /\b(the|and|with|from|your|this|run|start|history|challenge|home|lesson|hints|task|done|show|not)\b/i;
const routes = ['', 'tracks', 'history', 'challenge', 'donate', 'missing', 'learn/knn', 'learn/challenge-rag', 'quiz/knn'];

async function lessonIds(page, url) {
  const ids = [];
  for (const route of ['tracks', 'challenge']) {
    await openPage(page, url, route);
    await page.locator('.lesson-link').first().waitFor();
    const links = await page.locator('.lesson-link').evaluateAll((items) => items.map((a) => a.hash));
    ids.push(...links.map((hash) => hash.replace('#/learn/', '')));
  }
  return ids;
}

async function revealSolution(page) {
  const hints = page.locator('.hints');
  while (await hints.locator('button').count()) await hints.locator('button').click();
  return hints.locator('pre').innerText();
}

function solveLessons(shard, shards, language) {
  return async ({ browser, url }) => {
    const { page, problems } = await newPage(browser, { language });
    const ids = (await lessonIds(page, url)).filter((_, index) => index % shards === shard);
    assert(ids.length >= 10, 'lessons are listed');
    for (const id of ids) {
      await page.evaluate((hash) => { window.location.hash = hash; }, `#/learn/${id}`);
      await page.locator('.cm-content').waitFor();
      await engineReady(page);
      const solution = await revealSolution(page);
      await replaceCode(page, solution);
      await page.locator('.code .primary').click();
      await page.locator('.checks li').first().waitFor({ timeout: 45_000 });
      const missed = await page.locator('.checks li[data-passed="false"]').allInnerTexts();
      assert(missed.length === 0, `${id}: ${missed.join(' | ')}`);
      await page.waitForTimeout(500);
      await page.locator('.stage').screenshot({ path: `${output}/${id}.png` });
    }
    assert(problems.length === 0, problems.join('\n'));
  };
}

function checkLanguage(language) {
  return async ({ browser, url }) => {
    const { page } = await newPage(browser, { language });
    const forbidden = language === 'en' ? indonesian : english;
    const visit = async (name) => {
      const text = await page.evaluate(() => {
        const labels = [...document.querySelectorAll('[aria-label]')]
          .filter((item) => !item.closest('.languages') && !item.closest('.cm-editor'))
          .map((item) => item.getAttribute('aria-label'));
        const copy = document.body.cloneNode(true);
        copy.querySelectorAll('noscript, .cm-editor, pre, code, .languages, .katex').forEach((item) => item.remove());
        const parts = [...copy.querySelectorAll('*')].flatMap((item) =>
          [...item.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent));
        return [...labels, ...parts, document.title];
      });
      const wrong = text.filter((item) => forbidden.test(item ?? ''));
      assert(wrong.length === 0, `${name}: ${wrong.slice(0, 3).join(' | ')}`);
    };
    for (const route of routes) {
      await openPage(page, url, route);
      await visit(route);
      if (route.startsWith('learn/')) {
        for (const tab of ['formula', 'live']) {
          await page.locator(`#tab-${tab}`).click();
          await visit(`${route} ${tab}`);
        }
      }
    }
    assert((await page.locator('html').getAttribute('lang')) === language, 'html lang is set');
  };
}

const tests = {
  'lessons part 1': solveLessons(0, 4, 'en'),
  'lessons part 2': solveLessons(1, 4, 'id'),
  'lessons part 3': solveLessons(2, 4, 'en'),
  'lessons part 4': solveLessons(3, 4, 'id'),
  'English mode has no Indonesian': checkLanguage('en'),
  'Indonesian mode has no English': checkLanguage('id'),

  'a solved lesson leads to the quiz and the next lesson': async ({ browser, url }) => {
    const { page, problems } = await newPage(browser, { language: 'en' });
    await page.goto(`${url}#/learn/functions`);
    await engineReady(page);
    await replaceCode(page, await revealSolution(page));
    await page.locator('.code .primary').click();
    await page.getByRole('link', { name: 'Continue to the quiz' }).click();
    const questions = page.locator('.question');
    await questions.first().waitFor();
    const total = await questions.count();
    assert(total >= 3 && total <= 5, `${total} questions`);
    const submit = page.getByRole('button', { name: 'Submit' });
    for (let i = 0; i < total; i += 1) {
      assert(await submit.isDisabled(), 'submit waits for every answer');
      await questions.nth(i).locator('input').first().check();
    }
    await submit.click();
    await page.getByText(/^\d of \d correct$/).waitFor();
    assert((await page.locator('[data-mark="rightAnswer"]').count()) === total, 'answers are shown');
    await page.getByRole('button', { name: 'Try again' }).click();
    assert((await page.locator('.question input:checked').count()) === 0, 'retry clears the answers');
    for (let i = 0; i < total; i += 1) await questions.nth(i).locator('input').last().check();
    await submit.click();
    await page.getByRole('link', { name: /^Next track: / }).click();
    await page.locator('.cm-content').waitFor();
    assert(problems.length === 0, problems.join('\n'));
  },

  'language switch keeps the code': async ({ browser, url }) => {
    const { page } = await newPage(browser, { language: 'en' });
    await page.goto(`${url}#/learn/knn`);
    await replaceCode(page, 'k = 9');
    await page.getByRole('button', { name: 'Bahasa Indonesia' }).click();
    await page.getByRole('button', { name: 'Jalankan kode' }).waitFor();
    assert((await page.locator('.cm-content').innerText()).includes('k = 9'), 'code survives');
  },

  'typing redraws the network before running': async ({ browser, url }) => {
    const { page } = await newPage(browser, { language: 'en' });
    await page.goto(`${url}#/learn/layers`);
    await engineReady(page);
    const canvas = page.locator('.stage canvas');
    await replaceCode(page, 'from torch import nn\nnn.Linear(2, 3)');
    await page.getByText('From the code you are typing').waitFor();
    await page.waitForTimeout(600);
    const before = await canvas.screenshot();
    await replaceCode(page, 'from torch import nn\nnn.Linear(6, 9)\nnn.Linear(9, 4)\nnn.Linear(4, 1)');
    await page.waitForTimeout(900);
    const after = await canvas.screenshot();
    assert(Math.abs(before.length - after.length) > 2000, 'the drawing changed');
  },

  'history restores code and cursor': async ({ browser, url }) => {
    const { page } = await newPage(browser, { language: 'en' });
    await page.goto(`${url}#/learn/vectors`);
    await replaceCode(page, 'first = 1\nsecond = 2\nthird = 3');
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(600);
    await page.goto(`${url}#/history`);
    await page.reload();
    await page.getByText('Line 2').waitFor();
    await page.getByRole('link', { name: 'Continue' }).click();
    assert((await page.locator('.cm-content').innerText()).includes('second = 2'), 'code restored');
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
    assert(saved.last === 'vectors', 'last lesson stored');
    await page.goto(`${url}#/history`);
    await page.locator('html[data-page="history"]').waitFor();
    await page.getByRole('button', { name: 'Delete all history' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByText('Nothing here yet').waitFor();
  },

  'one lesson can be removed from the history': async ({ browser, url }) => {
    const record = (updated) => ({ code: `x = ${updated}`, cursor: 0, done: true, runs: 1, quiz: 4, updated });
    const progress = { language: 'en', last: 'types', records: { variables: record(1), types: record(3), lists: record(2) } };
    const { page } = await newPage(browser, { progress });
    await openPage(page, url, 'history');
    await page.getByRole('button', { name: 'Delete Data types from history' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    assert((await page.locator('tbody tr').count()) === 3, 'cancel keeps it');
    await page.getByRole('button', { name: 'Delete Data types from history' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await page.locator('tbody tr').nth(2).waitFor({ state: 'detached' });
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
    assert(!saved.records.types && saved.records.lists && saved.records.variables, 'only that lesson is gone');
    assert(saved.last === 'lists', 'the last position moves on');
  },

  'zooming keeps one page and the scroll position rules': async ({ browser, url }) => {
    const { page, problems } = await newPage(browser, { language: 'en' });
    await openPage(page, url, 'tracks');
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.evaluate(() => {
      window.flashes = 0;
      const watch = () => {
        const layers = [...document.querySelectorAll('.layer')];
        if (layers.length === 2 && layers.some((layer) => !layer.style.transform)) window.flashes += 1;
        requestAnimationFrame(watch);
      };
      watch();
      window.location.hash = '#/challenge';
    });
    await page.locator('html[data-moving]').waitFor();
    assert((await page.locator('.layer').count()) === 2, 'both pages are visible while zooming');
    await page.locator('html[data-page="challenge"]').waitFor();
    assert((await page.evaluate(() => window.flashes)) === 0, 'the old page never flashes');
    assert((await page.locator('main').count()) === 1, 'one page remains');
    assert((await page.evaluate(() => window.scrollY)) === 0, 'the new page starts at the top');
    assert((await page.locator('.layer').getAttribute('style')) === null, 'no leftover transform');
    await page.evaluate(() => { window.location.hash = '#/'; });
    await page.locator('html[data-page=""]').waitFor();
    assert(problems.length === 0, problems.join('\n'));
  },

  'errors point to the right line': async ({ browser, url }) => {
    const { page } = await newPage(browser, { language: 'id' });
    await page.goto(`${url}#/learn/loops`);
    await engineReady(page);
    await replaceCode(page, 'a = 1\nprint(b)');
    await page.getByText('Nama b belum didefinisikan.').waitFor();
    await replaceCode(page, 'import h2o');
    await page.getByText('h2o butuh server').waitFor();
    await replaceCode(page, 'a = 1\nb = a / 0');
    await page.getByRole('button', { name: 'Jalankan kode' }).click();
    await page.locator('.problems', { hasText: 'ZeroDivisionError' }).waitFor();
    assert((await page.locator('.problems').innerText()).includes('Baris 2'), 'line is shown');
  },

  'matplotlib charts appear on the stage': async ({ browser, url }) => {
    const { page, problems } = await newPage(browser, { language: 'en' });
    await page.goto(`${url}#/learn/loops`);
    await engineReady(page);
    await replaceCode(page, 'import matplotlib.pyplot as plt\nplt.plot([1, 4, 9])\nplt.show()');
    await page.getByRole('button', { name: 'Run code' }).click();
    await page.getByAltText('Chart made by your code').waitFor({ timeout: 45_000 });
    assert(problems.length === 0, problems.join('\n'));
  },

  'the menu works on top of the brain': async ({ browser, url }) => {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const { page, context } = await newPage(browser, { language: 'en', viewport });
      for (const [name, route] of [['History', 'history'], ['Challenge', 'challenge'], ['Donate', 'donate']]) {
        await openPage(page, url, '');
        await page.locator('.brain canvas').waitFor();
        await page.getByRole('link', { name }).click({ timeout: 5000 });
        assert(page.url().endsWith(`#/${route}`), `${name} opens`);
      }
      await context.close();
    }
  },

  'brain turns when dragged': async ({ browser, url }) => {
    const { page, problems } = await newPage(browser, { language: 'en', reducedMotion: 'reduce' });
    await page.goto(url);
    const brain = page.locator('.brain canvas');
    await brain.waitFor();
    await page.waitForTimeout(900);
    const still = await brain.screenshot();
    await page.waitForTimeout(400);
    assert(still.equals(await brain.screenshot()), 'reduced motion keeps it still');
    await page.mouse.move(1000, 400);
    await page.mouse.down();
    await page.mouse.move(1070, 430, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(400);
    assert(!still.equals(await brain.screenshot()), 'dragging turns it');
    assert((await page.locator('html').getAttribute('data-page')) === '', 'a short drag stays on Home');
    assert(problems.length === 0, problems.join('\n'));
  },

  'turning the brain to a page name opens that page': async ({ browser, url }) => {
    for (const reducedMotion of ['reduce', 'no-preference']) {
      const { page, context, problems } = await newPage(browser, { language: 'en', reducedMotion });
      for (const [distance, name, route] of [[205, 'Donate', 'donate'], [-205, 'Learning path', 'tracks']]) {
        await openPage(page, url, '');
        await page.locator('.brain canvas').waitFor();
        await page.waitForTimeout(700);
        await page.mouse.move(1000, 400);
        await page.mouse.down();
        await page.mouse.move(1000 + distance, 400, { steps: 8 });
        await page.getByText(`Release to open ${name}`).waitFor({ timeout: 5000 });
        await page.mouse.up();
        await page.locator(`html[data-page="${route}"]`).waitFor();
        await page.locator('html:not([data-moving])').waitFor();
      }
      assert(problems.length === 0, problems.join('\n'));
      await context.close();
    }
  },

  'the keyboard can open a page from the brain': async ({ browser, url }) => {
    const { page } = await newPage(browser, { language: 'en', reducedMotion: 'reduce' });
    await openPage(page, url, '');
    await page.locator('.brain').focus();
    for (let i = 0; i < 12 && !(await page.locator('.brain-hint[data-armed]').count()); i += 1) {
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(500);
    }
    await page.keyboard.press('Enter');
    await page.locator('html:not([data-page=""])').waitFor({ timeout: 5000 });
  },

  'scrolling Home changes the theme and pages keep it': async ({ browser, url }) => {
    const { page } = await newPage(browser, { language: 'en' });
    await openPage(page, url, '');
    const theme = () => page.locator('html').getAttribute('data-theme');
    assert((await theme()) === 'ocean', 'starts blue');
    await page.getByRole('heading', { name: 'About this website' }).scrollIntoViewIfNeeded();
    await page.evaluate(() => document.querySelectorAll('.chapter')[0].scrollIntoView({ block: 'center' }));
    await page.locator('html[data-theme="sunset"]').waitFor();
    await page.evaluate(() => document.querySelectorAll('.chapter')[1].scrollIntoView({ block: 'center' }));
    await page.locator('html[data-theme="toxin"]').waitFor();
    assert((await page.getByRole('link', { name: /^GitHub/ }).getAttribute('href')).startsWith('https://github.com/'), 'GitHub link');
    await page.getByRole('link', { name: 'Open the learning path' }).click();
    await page.locator('html[data-page="tracks"]').waitFor();
    assert((await theme()) === 'toxin', 'the next page keeps it');
    await page.reload();
    assert((await theme()) === 'toxin', 'a reload keeps it');
    await openPage(page, url, '');
    assert((await theme()) === 'toxin', 'Home starts with it');
  },

  'fast navigation ends on the last page': async ({ browser, url }) => {
    const { page, problems } = await newPage(browser, { language: 'en' });
    await openPage(page, url, 'tracks');
    for (const route of ['history', 'challenge', 'donate', 'learn/loops', 'history', 'challenge']) {
      await page.evaluate((hash) => { window.location.hash = hash; }, `#/${route}`);
      await page.waitForTimeout(160);
    }
    await page.locator('html[data-page="challenge"]').waitFor();
    await page.locator('html:not([data-moving])').waitFor();
    await page.getByRole('heading', { name: 'Challenges' }).waitFor();
    assert(problems.length === 0, problems.join('\n'));
  },

  'tracks are numbered and show progress': async ({ browser, url }) => {
    const record = { code: 'x', cursor: 0, done: true, runs: 1, quiz: 4, updated: 1 };
    const progress = { language: 'en', last: 'types', records: { variables: record, types: record } };
    const { page } = await newPage(browser, { progress });
    await openPage(page, url, 'tracks');
    const first = page.locator('.tracks > li').first();
    assert((await first.locator('.bar').innerText()).trim() === '25%', '2 of 8 is 25%');
    const names = await first.locator('.lesson-link').evaluateAll((items) => items.map((item) => `${item.children[0].textContent} ${item.children[1].textContent}`));
    assert(names[0] === '1.1 Variables' && names[7] === '1.8 Functions', names.join(', '));
  },

  'no sideways scrolling at any width': async ({ browser, url }) => {
    for (const width of [375, 640, 768, 1280, 1920]) {
      const { page, context } = await newPage(browser, { language: 'id', viewport: { width, height: 720 } });
      for (const route of routes) {
        await openPage(page, url, route);
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert(extra <= 0, `${route} at ${width} overflows by ${extra}px`);
      }
      await context.close();
    }
  },

  'keyboard reaches and leaves the editor': async ({ browser, url }) => {
    const { page } = await newPage(browser, { language: 'en' });
    await page.goto(`${url}#/learn/loops`);
    await page.locator('.cm-content').focus();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('.cm-editor')));
    assert(!inside, 'focus leaves the editor');
    await page.locator('#tab-briefing').focus();
    await page.keyboard.press('ArrowRight');
    assert((await page.locator('#tab-formula').getAttribute('aria-selected')) === 'true', 'arrow keys change tabs');
  },
};

await runTests(tests);
