import { PRACTICE_PART_1 } from './practicePart1.js';
import { PRACTICE_PART_2 } from './practicePart2.js';

export const PRACTICE_WORLDS = [...PRACTICE_PART_1, ...PRACTICE_PART_2];
export const PRACTICE_ITEMS = PRACTICE_WORLDS.flatMap((w) => w.questions);
