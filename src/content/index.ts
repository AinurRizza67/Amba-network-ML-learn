import { classicTrack } from './track-classic';
import { dataTrack } from './track-data';
import { foundationsTrack } from './track-foundations';
import { languageTrack } from './track-language';
import { mathTrack } from './track-math';
import { neuralTrack } from './track-neural';
import { pythonTrack } from './track-python';
import { ragTrack } from './track-rag';
import { quizzes } from './quizzes';
import type { Lesson, Quiz, Track } from './types';

function deepFreeze<Value>(value: Value): Value {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

export const tracks: readonly Track[] = deepFreeze([
  pythonTrack,
  dataTrack,
  mathTrack,
  foundationsTrack,
  classicTrack,
  neuralTrack,
  languageTrack,
  ragTrack,
]);

export const lessons: readonly Lesson[] = Object.freeze(tracks.flatMap((track) => track.lessons));
export const challenges: readonly Lesson[] = Object.freeze(tracks.map((track) => track.challenge));

const byId: ReadonlyMap<string, Lesson> = new Map(
  [...lessons, ...challenges].map((lesson) => [lesson.id, lesson]),
);

export const findQuiz = (id: string): readonly Quiz[] | undefined =>
  Object.hasOwn(quizzes, id) ? quizzes[id] : undefined;
export const findLesson = (id: string): Lesson | undefined => byId.get(id);
export const isChallenge = (id: string): boolean => challenges.some((item) => item.id === id);
export const findTrack = (lessonId: string): Track | undefined =>
  tracks.find(
    (track) =>
      track.challenge.id === lessonId || track.lessons.some((lesson) => lesson.id === lessonId),
  );

export function nextLesson(id: string): Lesson | undefined {
  const index = lessons.findIndex((lesson) => lesson.id === id);
  return index >= 0 ? lessons[index + 1] : undefined;
}
