import { useSyncExternalStore } from 'react';
import { findLesson } from '../content';
import type { Language } from '../content/types';

export interface LessonRecord {
  readonly code: string;
  readonly cursor: number;
  readonly done: boolean;
  readonly runs: number;
  readonly quiz: number;
  readonly updated: number;
}

export interface Progress {
  readonly language: Language;
  readonly last: string | null;
  readonly records: Readonly<Record<string, LessonRecord>>;
}

const STORAGE_KEY = 'neutronlab.progress.v1';
export const MAX_CODE_LENGTH = 20_000;
const MAX_STORED_LENGTH = 2_000_000;

const listeners = new Set<() => void>();
let persistent = true;
let progress = load();

function detectLanguage(): Language {
  return navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
}

function wholeNumber(value: unknown, limit: number): number {
  const valid = typeof value === 'number' && Number.isFinite(value) && value >= 0;
  return valid ? Math.min(Math.floor(value), limit) : 0;
}

function parseRecord(value: unknown): LessonRecord | null {
  if (typeof value !== 'object' || value === null) return null;
  const { code, cursor, done, runs, quiz, updated } = value as Record<string, unknown>;
  if (typeof code !== 'string' || code.length > MAX_CODE_LENGTH) return null;
  return {
    code,
    cursor: wholeNumber(cursor, code.length),
    done: done === true,
    runs: wholeNumber(runs, 1_000_000),
    quiz: wholeNumber(quiz, 5),
    updated: wholeNumber(updated, Date.now()),
  };
}

export function parseProgress(text: string | null): Progress {
  const empty: Progress = { language: detectLanguage(), last: null, records: {} };
  if (!text || text.length > MAX_STORED_LENGTH) return empty;
  try {
    const { language, last, records } = JSON.parse(text) as Record<string, unknown>;
    const entries = typeof records === 'object' && records !== null ? Object.entries(records) : [];
    const valid = entries.flatMap(([id, value]) => {
      const record = findLesson(id) ? parseRecord(value) : null;
      return record ? [[id, record] as const] : [];
    });
    return {
      language: language === 'en' || language === 'id' ? language : empty.language,
      last: typeof last === 'string' && findLesson(last) ? last : null,
      records: Object.fromEntries(valid),
    };
  } catch {
    return empty;
  }
}

function load(): Progress {
  try {
    return parseProgress(localStorage.getItem(STORAGE_KEY));
  } catch {
    persistent = false;
    return parseProgress(null);
  }
}

function commit(next: Progress): void {
  progress = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    persistent = true;
  } catch {
    persistent = false;
  }
  listeners.forEach((listener) => listener());
}

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  progress = load();
  listeners.forEach((listener) => listener());
});

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getProgress = (): Progress => progress;
export const isPersistent = (): boolean => persistent;
export const useProgress = (): Progress => useSyncExternalStore(subscribe, getProgress);

export function setLanguage(language: Language): void {
  commit({ ...progress, language });
}

export function saveLesson(id: string, patch: Partial<LessonRecord> & { code: string }): void {
  const previous = progress.records[id] ?? { cursor: 0, done: false, runs: 0, quiz: 0 };
  const record = { ...previous, ...patch, updated: Date.now() };
  if (record.code.length > MAX_CODE_LENGTH) return;
  commit({ ...progress, last: id, records: { ...progress.records, [id]: record } });
}

export function removeLesson(id: string): void {
  const records = Object.fromEntries(Object.entries(progress.records).filter(([key]) => key !== id));
  const [latest] = Object.entries(records).sort(([, a], [, b]) => b.updated - a.updated);
  const last = progress.last === id ? (latest?.[0] ?? null) : progress.last;
  commit({ ...progress, last, records });
}

export function clearProgress(): void {
  commit({ ...progress, last: null, records: {} });
}
