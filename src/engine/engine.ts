import type { Analysis, Lesson } from '../content/types';
import type { Request, Response, RunResult } from './protocol';

export type EngineStatus = 'booting' | 'ready' | 'loading' | 'running' | 'failed';
export type RunOutcome =
  | { readonly kind: 'result'; readonly result: RunResult }
  | { readonly kind: 'timeout' | 'stopped' | 'crashed' };

interface ActiveRun {
  readonly id: number;
  readonly onOutput: (text: string) => void;
  readonly finish: (outcome: RunOutcome) => void;
}

const RUN_LIMIT = 45_000;
const BOOT_LIMIT = 90_000;
const LOAD_LIMIT = 120_000;

class PythonEngine {
  private worker: Worker | null = null;
  private status: EngineStatus = 'booting';
  private listeners = new Set<() => void>();
  private active: ActiveRun | null = null;
  private pendingAnalysis = new Map<number, (analysis: Analysis) => void>();
  private counter = 0;
  private timer = 0;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getStatus = (): EngineStatus => this.status;

  start(): void {
    if (!this.worker) this.spawn();
  }

  restart = (): void => {
    this.stopWith('stopped');
  };

  analyze(code: string): Promise<Analysis> {
    this.start();
    const id = ++this.counter;
    this.pendingAnalysis.clear();
    return new Promise((resolve) => {
      this.pendingAnalysis.set(id, resolve);
      this.post({ type: 'analyze', id, code });
    });
  }

  run(lesson: Lesson, code: string, onOutput: (text: string) => void): Promise<RunOutcome> {
    if (this.active) return Promise.resolve({ kind: 'stopped' });
    this.start();
    const id = ++this.counter;
    return new Promise((resolve) => {
      this.active = { id, onOutput, finish: resolve };
      this.setStatus('loading');
      this.watch(LOAD_LIMIT);
      this.post({
        type: 'run',
        id,
        code,
        probe: lesson.probe ?? '',
        checks: JSON.stringify(lesson.checks.map((check) => check.expression)),
      });
    });
  }

  private spawn(): void {
    this.setStatus('booting');
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.addEventListener('message', (event: MessageEvent<Response>) => {
      if (worker === this.worker) this.receive(event.data);
    });
    worker.addEventListener('error', () => {
      if (worker === this.worker) this.fail();
    });
    this.worker = worker;
    this.watch(BOOT_LIMIT);
    const base = new URL(import.meta.env.BASE_URL, document.baseURI).href.split('#')[0];
    this.post({ type: 'boot', base: new URL('.', base).href });
  }

  private post(request: Request): void {
    this.worker?.postMessage(request);
  }

  private watch(limit: number): void {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      if (this.active) this.stopWith('timeout');
      else this.fail();
    }, limit);
  }

  private receive(message: Response): void {
    if (message.type === 'ready') {
      if (this.active) {
        this.setStatus('loading');
      } else {
        window.clearTimeout(this.timer);
        this.setStatus('ready');
      }
    } else if (message.type === 'failed') {
      this.fail();
    } else if (message.type === 'analysis') {
      this.pendingAnalysis.get(message.id)?.(message.analysis);
      this.pendingAnalysis.delete(message.id);
    } else if (this.active?.id === message.id) {
      this.receiveRun(message);
    }
  }

  private receiveRun(message: Extract<Response, { id: number }>): void {
    if (message.type === 'started') {
      this.setStatus('running');
      this.watch(RUN_LIMIT);
    } else if (message.type === 'output') {
      this.active?.onOutput(message.text);
    } else if (message.type === 'result') {
      this.complete({ kind: 'result', result: message.result });
    } else if (message.type === 'crashed') {
      this.stopWith('crashed');
    }
  }

  private complete(outcome: RunOutcome): void {
    const { active } = this;
    this.active = null;
    window.clearTimeout(this.timer);
    this.setStatus('ready');
    active?.finish(outcome);
  }

  private stopWith(kind: 'timeout' | 'stopped' | 'crashed'): void {
    const { active } = this;
    this.active = null;
    this.discard();
    this.spawn();
    active?.finish({ kind });
  }

  private fail(): void {
    const { active } = this;
    this.active = null;
    this.discard();
    this.setStatus('failed');
    active?.finish({ kind: 'crashed' });
  }

  private discard(): void {
    window.clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = null;
    this.pendingAnalysis.clear();
  }

  private setStatus(status: EngineStatus): void {
    this.status = status;
    this.listeners.forEach((listener) => listener());
  }
}

export const engine = new PythonEngine();
