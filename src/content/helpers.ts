import type { Analysis, Call, Check, Quiz, SceneData, Slider, Text } from './types';

export const t = (en: string, id: string): Text => ({ en, id });
export const tex = String.raw;

export const check = (expression: string, en: string, id: string): Check => ({
  expression,
  text: t(en, id),
});

export const slider = (
  key: string,
  label: Text,
  min: number,
  max: number,
  step: number,
  value: number,
): Slider => ({ key, label, min, max, step, value });

export const quiz = (question: Text, options: Text[], answer: number, reason: Text): Quiz => ({
  question,
  options,
  answer,
  reason,
});

export function findCalls(analysis: Analysis, suffix: string): readonly Call[] {
  return (analysis.calls ?? []).filter(
    (call) => call.name === suffix || call.name.endsWith(`.${suffix}`),
  );
}

export function argument(call: Call | undefined, name: string, index = -1): unknown {
  if (!call) return undefined;
  return call.kwargs[name] ?? (index >= 0 ? call.args[index] : undefined);
}

export function numeric(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function numbers(value: unknown, length?: number): number[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  if (length !== undefined && value.length !== length) return undefined;
  return value.every((item) => typeof item === 'number') ? (value as number[]) : undefined;
}

export function grid(value: unknown): number[][] | undefined {
  if (!Array.isArray(value) || value.length === 0 || value.length > 12) return undefined;
  const width = Array.isArray(value[0]) ? value[0].length : 0;
  const valid = value.every((row) => numbers(row, width) !== undefined);
  return valid && width <= 12 ? (value as number[][]) : undefined;
}

export function compact(data: Record<string, unknown>): SceneData {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
}

export function parameter(suffix: string, name: string, target: string, index = -1) {
  return (analysis: Analysis): SceneData => {
    const value = numeric(argument(findCalls(analysis, suffix)[0], name, index));
    return compact({ [target]: value });
  };
}

const ACTIVATIONS = ['ReLU', 'Sigmoid', 'Tanh', 'Softmax', 'Dropout'];

export function networkFromCode(analysis: Analysis): SceneData {
  const layers: number[] = [];
  const activations: string[] = [];
  let complete = true;
  for (const call of analysis.calls ?? []) {
    const name = call.name.split('.').pop() ?? '';
    if (name === 'Linear') {
      const input = numeric(argument(call, 'in_features', 0));
      const output = numeric(argument(call, 'out_features', 1));
      complete = Boolean(input && output && input >= 1 && output >= 1);
      if (!complete || !input || !output) continue;
      if (layers.length === 0) layers.push(input);
      layers.push(output);
      activations.push('');
    } else if (ACTIVATIONS.includes(name) && complete && activations.length > 0) {
      const last = activations.length - 1;
      activations[last] = [activations[last], name].filter(Boolean).join(' + ');
    }
  }
  return layers.length > 0 ? { layers, activations } : {};
}

export function variablesFromCode(analysis: Analysis): SceneData {
  const items = Object.entries(analysis.values ?? {}).slice(0, 8);
  if (items.length === 0) return {};
  return { items: items.map(([name, value]) => [name, pythonType(value), pythonText(value)]) };
}

function pythonType(value: unknown): string {
  if (typeof value === 'boolean') return 'bool';
  if (typeof value === 'string') return 'str';
  if (typeof value === 'number') return Number.isInteger(value) ? 'int' : 'float';
  return Array.isArray(value) ? 'list' : 'object';
}

function pythonText(value: unknown): string {
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  return typeof value === 'string' ? `"${value}"` : JSON.stringify(value);
}

export function blobs(centers: number[][], count: number, spread: number): number[][] {
  let state = 42;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  const normal = () =>
    Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(2 * Math.PI * random());
  return centers.flatMap(([x, y], label) =>
    Array.from({ length: count }, () => [x + normal() * spread, y + normal() * spread, label]),
  );
}

export const boundaryProbe = (predict: string, features = 'X', labels = 'y'): string => `
import numpy as _np
_X = _np.asarray(${features}, dtype=float)[:, :2]
_y = _np.asarray(${labels}).reshape(-1)
_lo, _hi = _X.min(0), _X.max(0)
_pad = (_hi - _lo) * 0.08
_lo, _hi = _lo - _pad, _hi + _pad
_gx, _gy = _np.meshgrid(_np.linspace(_lo[0], _hi[0], 30), _np.linspace(_lo[1], _hi[1], 30))
_G = _np.c_[_gx.ravel(), _gy.ravel()]
viz = {
    "bounds": [_lo[0], _hi[0], _lo[1], _hi[1]],
    "points": _np.c_[_X, _y][:260],
    "grid": {"size": 30, "values": _np.asarray(${predict}, dtype=float).reshape(-1)},
}
`;
