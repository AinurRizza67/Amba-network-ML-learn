import { loadPyodide, type PyodideInterface } from 'pyodide';
import type { Request as LabRequest, Response as LabResponse } from './protocol';
import { restrictWorker } from './sandbox';

interface Runtime {
  analyze(code: string, bundled: string): string;
  execute(code: string, probe: string, checks: string): string;
}

const MAX_OUTPUT = 20_000;
const MODEL_IMPORT = /\b(?:sentence_transformers|transformers)\b/;
const BUNDLED = [
  'numpy',
  'pandas',
  'scipy',
  'sklearn',
  'matplotlib',
  'xgboost',
  'lightgbm',
  'joblib',
];

const sources = import.meta.glob<string>('../../python/**/*.py', {
  query: '?raw',
  import: 'default',
  eager: true,
});

let python: PyodideInterface;
let runtime: Runtime | undefined;
let base = '';
let currentRun = 0;
let printed = 0;
let modelsLoaded = false;
let queue: Promise<void> = Promise.resolve();

const send = (message: LabResponse) => self.postMessage(message);

function writeOutput(buffer: Uint8Array): number {
  const remaining = MAX_OUTPUT - printed;
  if (remaining > 0) {
    const text = new TextDecoder().decode(buffer);
    printed += text.length;
    send({ type: 'output', id: currentRun, text: text.slice(0, remaining) });
    if (printed >= MAX_OUTPUT) send({ type: 'output', id: currentRun, text: '\n[...]\n' });
  }
  return buffer.length;
}

function installSources(): void {
  for (const [file, source] of Object.entries(sources)) {
    const target = `/lab/${file.split('/python/')[1]}`;
    python.FS.mkdirTree(target.slice(0, target.lastIndexOf('/')));
    python.FS.writeFile(target, source);
  }
  python.runPython('import sys; sys.path.insert(0, "/lab")');
}

async function loadModels(): Promise<void> {
  if (modelsLoaded) return;
  python.FS.mkdirTree('/models');
  const files = ['vocab.txt', 'tinybert.npz', 'minilm.npz'];
  await Promise.all(
    files.map(async (file) => {
      const response = await fetch(`${base}models/${file}`);
      if (!response.ok) throw new Error(`Model file unavailable: ${file}`);
      python.FS.writeFile(`/models/${file}`, new Uint8Array(await response.arrayBuffer()));
    }),
  );
  modelsLoaded = true;
}

async function boot(address: string): Promise<void> {
  base = address;
  restrictWorker(base);
  python = await loadPyodide({
    indexURL: `${base}pyodide/`,
    env: { HOME: '/home/pyodide', MPLBACKEND: 'agg' },
  });
  python.setStdout({ write: writeOutput, isatty: false });
  python.setStderr({ write: writeOutput, isatty: false });
  installSources();
  await python.loadPackage('numpy', { messageCallback: () => {} });
  runtime = python.pyimport('lab_runtime') as unknown as Runtime;
  send({ type: 'ready' });
}

async function loadImports(code: string): Promise<void> {
  const quiet = { messageCallback: () => {} };
  await python.loadPackagesFromImports(code, quiet);
  if (MODEL_IMPORT.test(code)) {
    await Promise.all([python.loadPackage('scipy', quiet), loadModels()]);
  }
}

async function run(request: Extract<LabRequest, { type: 'run' }>): Promise<void> {
  if (!runtime) return;
  try {
    await loadImports(request.code).catch((error: Error) => {
      if (error.message.includes('unavailable')) throw error;
    });
    currentRun = request.id;
    printed = 0;
    send({ type: 'started', id: request.id });
    const result = JSON.parse(runtime.execute(request.code, request.probe, request.checks));
    send({ type: 'result', id: request.id, result });
  } catch (error) {
    send({ type: 'crashed', id: request.id, message: String(error).slice(0, 400) });
  }
}

function analyze(request: Extract<LabRequest, { type: 'analyze' }>): void {
  if (!runtime) return;
  const analysis = JSON.parse(runtime.analyze(request.code, JSON.stringify(BUNDLED)));
  send({ type: 'analysis', id: request.id, analysis });
}

async function handle(request: LabRequest): Promise<void> {
  try {
    if (request.type === 'boot') await boot(request.base);
    else if (request.type === 'run') await run(request);
    else analyze(request);
  } catch (error) {
    send({ type: 'failed', message: String(error).slice(0, 400) });
  }
}

self.addEventListener('unhandledrejection', (event) => {
  if (!runtime) send({ type: 'failed', message: String(event.reason).slice(0, 400) });
});

self.addEventListener('message', (event: MessageEvent<LabRequest>) => {
  queue = queue.then(() => handle(event.data));
});
