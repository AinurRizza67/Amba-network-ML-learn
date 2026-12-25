import type { SceneData, SceneName } from '../content/types';
import { bars, flow, loop, machine, matrix, table, vars } from './basics';
import { descent, histogram, matmul, sigmoid, vectors } from './mathematics';
import { confusion, curves, forest, plane, tree } from './models';
import { attention, conv, network, retrieval, tokens } from './neural';
import { branch, repeat, slots } from './python';
import type { Painter } from './painter';

export type Scene = (painter: Painter, data: SceneData, time: number) => void;

export const scenes: Readonly<Record<SceneName, Scene>> = {
  vars,
  loop,
  branch,
  slots,
  repeat,
  machine,
  matrix,
  table,
  vectors,
  matmul,
  descent,
  histogram,
  plane,
  sigmoid,
  confusion,
  tree,
  forest,
  curves,
  network,
  bars,
  conv,
  attention,
  tokens,
  retrieval,
  flow,
};
