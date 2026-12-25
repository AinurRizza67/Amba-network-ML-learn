import { classicQuizzes } from './classic';
import { dataQuizzes } from './data';
import { foundationsQuizzes } from './foundations';
import { languageQuizzes } from './language';
import { mathQuizzes } from './math';
import { neuralQuizzes } from './neural';
import { pythonQuizzes } from './python';
import { ragQuizzes } from './rag';
import type { Quiz } from '../types';

export const quizzes: Readonly<Record<string, readonly Quiz[]>> = {
  ...classicQuizzes,
  ...dataQuizzes,
  ...foundationsQuizzes,
  ...languageQuizzes,
  ...mathQuizzes,
  ...neuralQuizzes,
  ...pythonQuizzes,
  ...ragQuizzes,
};
