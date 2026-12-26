export const MODULE_META = {
  id: 'P3-VOCAB-SPELLING-12',
  brand: 'Intellia',
  eyebrow: 'PRIMARY 3 · AEIS ENGLISH',
  heroEyebrow: 'Primary 3 · AEIS English Preparation',
  title: 'Primary 3 Vocabulary & Spelling',
  subtitle: 'AEIS ENGLISH PREPARATION',
  tagline: 'Hello Explorer! I am Pip the Owl. Join me to master all 12 Primary 3 vocabulary and spelling skills through interactive word puzzles and stories!',
};

export const STAGES = [
  { id: 'welcome', hash: 'welcome', label: 'Welcome', icon: 'home' },
  { id: 'dashboard', hash: 'dashboard', label: 'Home', icon: 'grid' },
  { id: 'lessons', hash: 'lessons', label: 'Lessons', icon: 'book' },
  { id: 'revision', hash: 'revision', label: 'Word Book', icon: 'bookmark' },
  { id: 'practice', hash: 'practise', label: 'Practice', icon: 'compass' },
  { id: 'challenge', hash: 'challenge', label: 'Word Games', icon: 'gamepad' },
  { id: 'quiz', hash: 'exam', label: 'Assessment', icon: 'check-circle' },
  { id: 'results', hash: 'results', label: 'Results', icon: 'chart' },
  { id: 'finish', hash: 'finish', label: 'Progress', icon: 'award' },
];

export const CARD_THEMES = [
  { accent: '#5d47d9', border: '#d2c5fc', bg: '#efeaff', badge: 'linear-gradient(155deg,#4431a8,#7562ec)' },
  { accent: '#5d47d9', border: '#d2c5fc', bg: '#efeaff', badge: 'linear-gradient(155deg,#3e2ca8,#6d5ce7)' },
  { accent: '#0d9488', border: '#9de8d9', bg: '#defaf2', badge: 'linear-gradient(155deg,#0b6e66,#14b8a6)' },
  { accent: '#0d9488', border: '#9de8d9', bg: '#defaf2', badge: 'linear-gradient(155deg,#0d7a70,#1cc6b2)' },
  { accent: '#0d9488', border: '#9de8d9', bg: '#defaf2', badge: 'linear-gradient(155deg,#0b6e66,#14b8a6)' },
  { accent: '#0d9488', border: '#9de8d9', bg: '#defaf2', badge: 'linear-gradient(155deg,#0d7a70,#1cc6b2)' },
  { accent: '#d94832', border: '#ffc5b5', bg: '#ffeae2', badge: 'linear-gradient(155deg,#b93824,#ff7a66)' },
  { accent: '#d94832', border: '#ffc5b5', bg: '#ffeae2', badge: 'linear-gradient(155deg,#c2412c,#ee5d47)' },
  { accent: '#d94832', border: '#ffc5b5', bg: '#ffeae2', badge: 'linear-gradient(155deg,#b93824,#ff7a66)' },
  { accent: '#b45309', border: '#fcd897', bg: '#fff2d6', badge: 'linear-gradient(155deg,#92400e,#f59e0b)' },
  { accent: '#b45309', border: '#fcd897', bg: '#fff2d6', badge: 'linear-gradient(155deg,#b45309,#ffb454)' },
  { accent: '#b45309', border: '#fcd897', bg: '#fff2d6', badge: 'linear-gradient(155deg,#92400e,#f59e0b)' },
];

export const CORE_TOPICS = [
  { id: 'synonyms-antonyms', code: 'V-01', num: 1, phase: 'Word Meaning', title: 'Synonyms & Antonyms', summary: 'Find words with the same or opposite meaning.', skillPill: 'Same & Opposite', icon: 'link', image: './assets/v2/v01-bird-park-v2.jpg' },
  { id: 'homophones-confused', code: 'V-02', num: 2, phase: 'Word Meaning', title: 'Homophones & Confused Words', summary: 'Choose the right spelling for sound-alike words.', skillPill: 'Sound-Alikes', icon: 'scale', image: './assets/homophones-scene.jpg' },
  { id: 'compound-words', code: 'V-03', num: 3, phase: 'Word Building', title: 'Compound Words', summary: 'Join two small words to make one new word.', skillPill: 'Two-in-One', icon: 'bolt', image: './assets/picnic-scene.jpg' },
  { id: 'prefixes-suffixes', code: 'V-04', num: 4, phase: 'Word Building', title: 'Prefixes & Suffixes', summary: 'Add word beginnings and endings to change meaning.', skillPill: 'Word Parts', icon: 'tag', image: './assets/prefixes-scene.jpg' },
  { id: 'word-families-roots', code: 'V-05', num: 5, phase: 'Word Building', title: 'Word Families & Root Words', summary: 'Spot base words that grow into whole word families.', skillPill: 'Root Words', icon: 'book', image: './assets/classroom-scene.jpg' },
  { id: 'contractions-expanded', code: 'V-06', num: 6, phase: 'Word Building', title: 'Contractions & Expanded Forms', summary: 'Shorten two words with an apostrophe or expand them.', skillPill: "Apostrophe '", icon: 'pin', image: './assets/contractions-scene.jpg' },
  { id: 'contextual-vocabulary', code: 'V-07', num: 7, phase: 'Word Choice', title: 'Contextual Vocabulary', summary: 'Use sentence clues to unlock unfamiliar words.', skillPill: 'Context Clues', icon: 'compass', image: './assets/writing-desk-scene.jpg' },
  { id: 'emotions-actions-personalities', code: 'V-08', num: 8, phase: 'Word Choice', title: 'Emotions, Actions & Personalities', summary: 'Pick exact words for feelings, deeds and character.', skillPill: 'Feelings & Traits', icon: 'user', image: './assets/emotions-scene.jpg' },
  { id: 'descriptive-words-expressions', code: 'V-09', num: 9, phase: 'Word Choice', title: 'Descriptive Words & Expressions', summary: 'Paint vivid scenes with sense and detail words.', skillPill: 'Vivid Details', icon: 'spark', image: './assets/descriptive-scene.jpg' },
  { id: 'commonly-misspelled', code: 'V-10', num: 10, phase: 'Spelling & Usage', title: 'Commonly Misspelled Words', summary: 'Spot and fix tricky everyday spelling traps.', skillPill: 'Spelling Fix', icon: 'check', image: './assets/spelling-scene.jpg' },
  { id: 'idioms-expressions', code: 'V-11', num: 11, phase: 'Spelling & Usage', title: 'Idioms & Simple Expressions', summary: 'Understand fun phrases with special meanings.', skillPill: 'Fun Phrases', icon: 'dial', image: './assets/idioms-scene.jpg' },
  { id: 'everyday-vocabulary', code: 'V-12', num: 12, phase: 'Spelling & Usage', title: 'Vocabulary for Everyday Situations', summary: 'Use the right words at school, shops and home.', skillPill: 'Real-Life Words', icon: 'clock', image: './assets/market-scene.jpg' },
];
