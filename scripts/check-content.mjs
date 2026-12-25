import { build } from 'vite';
import { loadPyodide } from 'pyodide';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const [shard, shards] = (process.argv[2] ?? '1/1').split('/').map(Number);

const indonesian =
  /\b(yang|dan|untuk|dengan|dari|adalah|tidak|jika|kamu|setiap|nilai|bobot|hitung|kembalikan|buat|sebuah|bukan|pakai|lalu|pada|karena|hanya)\b/i;
const english =
  /\b(the|and|with|from|this|that|when|your|every|each|which|because|write|return the|into|should|does|are)\b/i;

function fail(where, message) {
  failures.push(`${where}: ${message}`);
}

function checkTexts(where, value) {
  if (Array.isArray(value)) return value.forEach((item, i) => checkTexts(`${where}[${i}]`, item));
  if (typeof value !== 'object' || value === null) return;
  const keys = Object.keys(value);
  if (keys.length === 2 && 'en' in value && 'id' in value) {
    if (!value.en?.trim() || !value.id?.trim()) fail(where, 'empty translation');
    if (indonesian.test(value.en)) fail(where, `Indonesian word in English text: ${value.en}`);
    if (english.test(value.id.replace(/"[^"]*"/g, ''))) {
      fail(where, `English word in Indonesian text: ${value.id}`);
    }
    if (/\u2014|\u2013/.test(value.en + value.id)) fail(where, 'long dash');
    const code = where.includes('.options[');
    if (!code && value.en === value.id && value.en.split(' ').length > 2) fail(where, 'not translated');
    return;
  }
  for (const key of keys) checkTexts(`${where}.${key}`, value[key]);
}

function checkFormulas(where, lesson, katex) {
  const values = Object.fromEntries((lesson.sliders ?? []).map((s) => [s.key, s.value]));
  const extremes = [values];
  for (const pick of ['min', 'max']) {
    extremes.push(Object.fromEntries((lesson.sliders ?? []).map((s) => [s.key, s[pick]])));
  }
  const sources = lesson.brief.filter((step) => step.tex).map((step) => step.tex);
  for (const set of extremes) {
    for (const step of lesson.formula) {
      sources.push(typeof step.tex === 'function' ? step.tex(set) : step.tex);
    }
  }
  for (const source of sources) {
    if (/NaN|Infinity|undefined/.test(source)) fail(where, `broken number in formula: ${source}`);
    try {
      katex.renderToString(source, { throwOnError: true, strict: 'error' });
    } catch (error) {
      fail(where, error.message);
    }
  }
}

function checkQuizzes(content) {
  for (const lesson of content.lessons) {
    const questions = content.findQuiz(lesson.id) ?? [];
    if (questions.length < 3 || questions.length > 5) fail(lesson.id, 'needs 3 to 5 questions');
    questions.forEach((item, i) => {
      if (!item.options[item.answer]) fail(lesson.id, `question ${i} has no answer`);
      for (const language of ['en', 'id']) {
        const options = item.options.map((option) => option[language]);
        if (new Set(options).size !== options.length) fail(lesson.id, `question ${i} repeats an option`);
      }
    });
    checkTexts(`${lesson.id}.quiz`, questions);
  }
}

async function bundleContent(directory) {
  await build({
    root,
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    build: {
      ssr: 'src/content/index.ts',
      outDir: directory,
      rollupOptions: { output: { entryFileNames: 'content.mjs' } },
    },
  });
  return import(pathToFileURL(path.join(directory, 'content.mjs')).href);
}

async function mountPython(pyodide) {
  const base = path.join(root, 'python');
  const entries = await readdir(base, { recursive: true, withFileTypes: true });
  for (const entry of entries.filter((item) => item.name.endsWith('.py'))) {
    const source = path.join(entry.parentPath, entry.name);
    const relative = path.relative(base, source).replaceAll('\\', '/');
    const target = `/lab/${relative}`;
    pyodide.FS.mkdirTree(path.posix.dirname(target));
    pyodide.FS.writeFile(target, await readFile(source));
  }
  pyodide.FS.mkdirTree('/models');
  for (const file of await readdir(path.join(root, 'public', 'models'))) {
    pyodide.FS.writeFile(`/models/${file}`, await readFile(path.join(root, 'public', 'models', file)));
  }
  pyodide.runPython('import sys; sys.path.insert(0, "/lab")');
}

async function checkCode(lessons) {
  const pyodide = await loadPyodide({ indexURL: path.join(root, 'public', 'pyodide') });
  pyodide.setStdout({ batched: () => {} });
  pyodide.setStderr({ batched: () => {} });
  await pyodide.loadPackage(
    ['numpy', 'pandas', 'scikit-learn', 'matplotlib', 'xgboost', 'lightgbm'],
    { messageCallback: () => {} },
  );
  await mountPython(pyodide);
  const runtime = pyodide.pyimport('lab_runtime');
  for (const lesson of lessons) {
    const checks = JSON.stringify(lesson.checks.map((item) => item.expression));
    const started = performance.now();
    const solved = JSON.parse(runtime.execute(lesson.solution, lesson.probe ?? '', checks));
    const elapsed = Math.round(performance.now() - started);
    if (!solved.ok) fail(lesson.id, `solution crashed: ${solved.error.text}`);
    solved.checks?.forEach((passed, i) => {
      if (!passed) fail(lesson.id, `solution fails check ${i}: ${lesson.checks[i].expression}`);
    });
    if (solved.viz?.probe_error) fail(lesson.id, `probe: ${solved.viz.probe_error}`);
    if (lesson.probe && solved.ok && !solved.viz) fail(lesson.id, 'probe returned nothing');
    const analysis = JSON.parse(runtime.analyze(lesson.solution, '[]'));
    if (!analysis.valid || analysis.problems.length > 0) {
      fail(lesson.id, `solution reports problems: ${JSON.stringify(analysis.problems)}`);
    }
    if (lesson.live) lesson.live(analysis);
    const blank = JSON.parse(runtime.execute(lesson.starter, '', checks));
    if (blank.ok && blank.checks.every(Boolean)) fail(lesson.id, 'starter already passes');
    if (lesson.live) lesson.live(JSON.parse(runtime.analyze(lesson.starter, '[]')));
    console.log(`${lesson.id.padEnd(24)} ${elapsed} ms`);
  }
}

const directory = await mkdtemp(path.join(root, 'node_modules', '.content-'));
try {
  const content = await bundleContent(directory);
  const { default: katex } = await import('katex');
  const all = [...content.lessons, ...content.challenges];
  if (new Set(all.map((item) => item.id)).size !== all.length) fail('content', 'duplicate id');
  if (shard === 1) {
    checkTexts('tracks', content.tracks);
    checkQuizzes(content);
    all.forEach((lesson) => checkFormulas(lesson.id, lesson, katex));
  }
  await checkCode(all.filter((_, index) => index % shards === shard - 1));
  console.log(`${all.length} lessons in total`);
} finally {
  await rm(directory, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n${failures.length} problems\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('Content is valid');
