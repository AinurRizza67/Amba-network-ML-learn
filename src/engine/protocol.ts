import type { Analysis, SceneData } from '../content/types';

export interface RunError {
  readonly type: string;
  readonly message: string;
  readonly line: number | null;
  readonly text: string;
}

export interface RunResult {
  readonly ok: boolean;
  readonly error?: RunError;
  readonly checks?: readonly boolean[];
  readonly viz?: SceneData | null;
  readonly figure?: string;
}

export type Request =
  | { readonly type: 'boot'; readonly base: string }
  | { readonly type: 'analyze'; readonly id: number; readonly code: string }
  | {
      readonly type: 'run';
      readonly id: number;
      readonly code: string;
      readonly probe: string;
      readonly checks: string;
    };

export type Response =
  | { readonly type: 'ready' }
  | { readonly type: 'failed'; readonly message: string }
  | { readonly type: 'started'; readonly id: number }
  | { readonly type: 'output'; readonly id: number; readonly text: string }
  | { readonly type: 'analysis'; readonly id: number; readonly analysis: Analysis }
  | { readonly type: 'result'; readonly id: number; readonly result: RunResult }
  | { readonly type: 'crashed'; readonly id: number; readonly message: string };
