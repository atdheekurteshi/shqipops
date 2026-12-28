import type { LessonContent } from './lessonTypes';
import { lessons as mod01 } from './lessons/mod-01';
import { lessons as mod02 } from './lessons/mod-02';
import { lessons as mod03 } from './lessons/mod-03';
import { lessons as mod04 } from './lessons/mod-04';
import { lessons as mod05 } from './lessons/mod-05';
import { lessons as mod06 } from './lessons/mod-06';
import { lessons as mod07 } from './lessons/mod-07';
import { lessons as mod08 } from './lessons/mod-08';
import { lessons as mod09 } from './lessons/mod-09';
import { lessons as mod10 } from './lessons/mod-10';
import { lessons as mod11 } from './lessons/mod-11';
import { lessons as mod12 } from './lessons/mod-12';
import { lessons as mod13 } from './lessons/mod-13';
import { lessons as mod14 } from './lessons/mod-14';

export type { LessonContent };

// One file per module in ./lessons, in the order and with the titles of CURRICULUM (constants.ts).
const ALL: LessonContent[] = [
  ...mod01,
  ...mod02,
  ...mod03,
  ...mod04,
  ...mod05,
  ...mod06,
  ...mod07,
  ...mod08,
  ...mod09,
  ...mod10,
  ...mod11,
  ...mod12,
  ...mod13,
  ...mod14,
];

export const LESSONS: Record<string, LessonContent> = Object.fromEntries(
  ALL.map(lesson => [lesson.id, lesson]),
);
