import type { Lesson } from '../domain/types';
import { CH01_LESSONS } from './chapters/ch01';
import { CH02_LESSONS } from './chapters/ch02';
import { CH03_LESSONS } from './chapters/ch03';
import { CH04_LESSONS } from './chapters/ch04';
import { CH05_LESSONS } from './chapters/ch05';
import { CH06_LESSONS } from './chapters/ch06';
import { CH07_LESSONS } from './chapters/ch07';
import { CH08_LESSONS } from './chapters/ch08';

export const PUBLISHED_LESSONS: Lesson[] = [
  ...CH01_LESSONS,
  ...CH02_LESSONS,
  ...CH03_LESSONS,
  ...CH04_LESSONS,
  ...CH05_LESSONS,
  ...CH06_LESSONS,
  ...CH07_LESSONS,
  ...CH08_LESSONS,
];

const BY_ID = new Map<string, Lesson>(PUBLISHED_LESSONS.map((l) => [l.id, l]));

export function getLessonById(id: string): Lesson | null {
  return BY_ID.get(id) ?? null;
}

export function getLessonsForChapter(chapterId: number): Lesson[] {
  return PUBLISHED_LESSONS.filter((l) => l.chapterId === chapterId);
}

export function isLessonPlayable(id: string): boolean {
  return BY_ID.has(id);
}
