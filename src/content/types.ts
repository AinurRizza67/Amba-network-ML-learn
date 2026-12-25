export type Language = 'en' | 'id';

export interface Text {
  readonly en: string;
  readonly id: string;
}

export type SceneName =
  | 'vars'
  | 'loop'
  | 'branch'
  | 'slots'
  | 'repeat'
  | 'machine'
  | 'matrix'
  | 'table'
  | 'vectors'
  | 'matmul'
  | 'descent'
  | 'histogram'
  | 'plane'
  | 'sigmoid'
  | 'confusion'
  | 'tree'
  | 'forest'
  | 'curves'
  | 'network'
  | 'bars'
  | 'conv'
  | 'attention'
  | 'tokens'
  | 'retrieval'
  | 'flow';

export type SceneData = Readonly<Record<string, unknown>>;

export interface Call {
  readonly name: string;
  readonly line: number;
  readonly args: readonly unknown[];
  readonly kwargs: Readonly<Record<string, unknown>>;
}

export interface Problem {
  readonly line: number;
  readonly code: 'blank' | 'undefined' | 'module' | 'syntax' | 'indent';
  readonly detail: string;
}

export interface Analysis {
  readonly valid: boolean;
  readonly problems: readonly Problem[];
  readonly calls?: readonly Call[];
  readonly values?: Readonly<Record<string, unknown>>;
}

export interface BriefStep {
  readonly text: Text;
  readonly tex?: string;
  readonly data?: SceneData;
}

export interface FormulaStep {
  readonly tex: string | ((values: Readonly<Record<string, number>>) => string);
  readonly note: Text;
}

export interface Slider {
  readonly key: string;
  readonly label: Text;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
}

export interface Check {
  readonly expression: string;
  readonly text: Text;
}

export interface Quiz {
  readonly question: Text;
  readonly options: readonly Text[];
  readonly answer: number;
  readonly reason: Text;
}

export interface Lesson {
  readonly id: string;
  readonly title: Text;
  readonly goal: Text;
  readonly scene: SceneName;
  readonly data: SceneData;
  readonly brief: readonly BriefStep[];
  readonly formula: readonly FormulaStep[];
  readonly sliders?: readonly Slider[];
  readonly fromSliders?: (values: Readonly<Record<string, number>>) => SceneData;
  readonly live?: (analysis: Analysis) => SceneData;
  readonly probe?: string;
  readonly task: readonly Text[];
  readonly starter: string;
  readonly solution: string;
  readonly checks: readonly Check[];
  readonly hints: readonly Text[];
}

export interface Track {
  readonly id: string;
  readonly title: Text;
  readonly lessons: readonly Lesson[];
  readonly challenge: Lesson;
}
