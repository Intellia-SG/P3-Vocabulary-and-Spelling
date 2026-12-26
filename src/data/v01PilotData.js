// Isolated V-01 Pilot Lesson Content (Synonyms & Antonyms)
// Approved editorial specification: docs/V01_CONTENT_SPEC.md
// Lessons V-02 to V-12 remain untouched in lessonsPart1.js / lessonsPart2.js.

export const V01_PILOT = {
  id: 'synonyms-antonyms',
  code: 'V-01',
  number: 1,
  title: 'Synonyms & Antonyms',
  subtitle: 'Find words with similar meanings and opposite meanings in context.',
  estimatedTime: '~28 min (2 relaxed sittings)',
  sittings: {
    a: 'Sitting A · Phases 1–3 (~11 min)',
    b: 'Sitting B · Phases 4–6 (~17 min)',
  },
  phases: [
    { id: 'discover', num: 1, label: 'Discover', time: '3 min' },
    { id: 'understand', num: 2, label: 'Understand', time: '4 min' },
    { id: 'learn', num: 3, label: 'Learn Together', time: '4 min' },
    { id: 'practise', num: 4, label: 'Play & Practise', time: '8 min' },
    { id: 'remember', num: 5, label: 'Remember', time: '4 min' },
    { id: 'assess', num: 6, label: 'Show What You Know', time: '5 min' },
  ],
  discover: {
    objectives: [
      'Find words that have the same or similar meaning (synonyms).',
      'Find words that have the opposite meaning (antonyms).',
      'Choose a word that fits the meaning and grammar of the whole sentence.',
    ],
    whyItMatters:
      'Knowing synonyms and antonyms helps you understand new words when reading and makes your writing clearer and more interesting.',
    storyTitle: 'Morning at the Bird Park',
    image: './assets/v2/v01-bird-park-v2.jpg',
    imageAlt: 'Morning at the Bird Park pond with a large white pelican, a tiny duckling, a smiling student, and Pip the Owl',
    beats: [
      {
        speaker: 'Pip',
        role: 'Guide',
        character: 'pip',
        mood: 'normal',
        line: 'Look across the pond, everyone! A large white pelican just splashed into the water.',
        highlight: 'large',
      },
      {
        speaker: 'Leo',
        role: 'Learner',
        character: 'leo',
        mood: 'excited',
        line: 'Whoa, it is huge! Look how tiny that duckling beside it is. It is smaller than my shoe!',
        highlight: 'huge / tiny',
      },
      {
        speaker: 'Mei',
        role: 'Modeler',
        character: 'mei',
        mood: 'normal',
        line: 'Great words, Leo! Large and huge have very similar meanings in this scene. And tiny is the opposite of huge!',
        highlight: 'similar / opposite',
      },
      {
        speaker: 'Leo',
        role: 'Learner',
        character: 'leo',
        mood: 'normal',
        line: 'Wait — the parrots are so noisy, while the owls inside the hall are very quiet. Is quiet a synonym or an antonym for noisy?',
        highlight: 'noisy / quiet',
      },
      {
        speaker: 'Pip',
        role: 'Guide',
        character: 'pip',
        mood: 'idea',
        line: 'Remember: S for Synonym means Same (or similar), and A for Antonym means Against (opposite). Help Leo pick the right answer!',
        highlight: 'Same / Against',
      },
    ],
    checkpoint: {
      prompt: 'Which word is an antonym (opposite) for "noisy"?',
      options: ['loud', 'quiet', 'happy'],
      answer: 'quiet',
      feedback: {
        quiet: 'Yes! "Noisy" means lots of sounds, and "quiet" means very little or no sound. They are opposites in this context.',
        loud: 'Careful! "Loud" is similar to "noisy" here (both describe strong sound), not the opposite. Look for the word meaning little or no sound.',
        happy: '"Happy" describes a feeling, not sound. Opposites must compare the same idea (sound).',
      },
    },
  },
  understand: {
    definitions: [
      {
        kind: 'synonym',
        symbol: '=',
        title: 'Synonym',
        analogy: 'Twin Badges',
        clue: 'S for Synonym = Same (or similar)',
        text: 'A word with the same or very similar meaning in the sentence (for example, shut and close).',
      },
      {
        kind: 'antonym',
        symbol: '↔',
        title: 'Antonym',
        analogy: 'Seesaw Ends',
        clue: 'A for Antonym = Against (opposite)',
        text: 'A word at the opposite end of the same idea (for example, large and tiny — both describe size).',
      },
    ],
    contrastRows: [
      { idea: 'Feeling', sentence: 'Mei was happy when Grandma visited.', similar: 'glad', opposite: 'sad' },
      { idea: 'Size', sentence: 'The large basket held ten mangoes.', similar: 'huge', opposite: 'tiny' },
      { idea: 'Sound*', sentence: 'The playground was noisy at recess.', similar: 'loud*', opposite: 'quiet' },
      { idea: 'Tidiness', sentence: 'Please keep your desk tidy.', similar: 'neat', opposite: 'messy' },
    ],
    noisyNuance:
      'Noisy and loud are contextually similar, not always interchangeable. "Noisy" describes a place full of many sounds mixed together (a noisy classroom), while "loud" describes high volume — even a single sound (a loud clap).',
    contextFitNote: {
      good: 'She tied a long ribbon across the table.',
      bad: 'She tied a tall ribbon across the table.',
      explain: 'Always re-read the whole sentence to check whether a similar word actually fits naturally.',
    },
    temperatureScale: {
      cold: [
        { word: 'cool', note: 'a light breeze' },
        { word: 'chilly', note: 'need a light jacket' },
        { word: 'freezing', note: 'very cold — like ice' },
      ],
      warm: [
        { word: 'warm', note: 'pleasantly cosy' },
        { word: 'hot', note: 'high heat (sunny day)' },
      ],
      boilingNote:
        'Safety & usage note: "Boiling" is NOT an ordinary synonym for "hot". It specifically describes very hot liquids that bubble (boiling water or soup) — dangerously hot and never safe to touch.',
    },
  },
  learn: {
    workedExamples: [
      {
        id: 'we-1',
        tag: 'Synonym in Context',
        prompt: 'Replace "shut" with a synonym: "Please shut the window before it rains."',
        steps: [
          'Read the clue: Rain is coming, so we want the window no longer open.',
          'Check the question word: It asks for a synonym (similar meaning).',
          'Test the choices: "open" is opposite; "paint" is unrelated; "close" keeps the same meaning.',
        ],
        answer: 'close',
        resultSentence: '"Please close the window before it rains."',
      },
      {
        id: 'we-2',
        tag: 'Spotting the Antonym Trap',
        prompt: 'Which word is an antonym for "brave" in: "The puppy was brave in the dark room."?',
        steps: [
          'Notice the question word: ANTONYM means OPPOSITE — watch out for a synonym trap!',
          'Think of the meaning: "Brave" means not afraid of danger.',
          'Test each choice: "bold" is a synonym trap! "hungry" is about food. "afraid" is the opposite and fits the sentence.',
        ],
        answer: 'afraid',
        resultSentence: '"The puppy was afraid in the dark room."',
      },
      {
        id: 'we-3',
        tag: 'Context Fit (Long vs Tall)',
        prompt: 'Look at a ribbon stretched across a table. Pick the better fit: "She tied a (long / tall) ribbon around the gift box."',
        steps: [
          'Both "long" and "tall" describe big size, so they feel similar.',
          'Check the direction: "tall" measures height going up (a tall tree); "long" measures length going across (a long ribbon).',
          'Choose the word that matches the ribbon going across the box.',
        ],
        answer: 'long',
        resultSentence: '"She tied a long ribbon around the gift box."',
      },
    ],
    guided: [
      {
        id: 'g-1',
        skill: 'Synonym Check',
        prompt: '"The race will start when the whistle blows." Which word is a synonym for "start"?',
        options: ['begin', 'finish', 'pause'],
        answer: 'begin',
        hint: 'Look for the word that keeps the meaning "the race gets going".',
        correctFeedback: 'Spot on! "Start" and "begin" mean the same thing in this sentence.',
        wrongFeedback: {
          finish: '"Finish" means the race ends — that is the opposite (antonym) of start!',
          pause: '"Pause" means stop for a short while, not start.',
        },
      },
      {
        id: 'g-2',
        skill: 'Antonym Trap Check',
        prompt: 'Which word is an antonym for "kind"?',
        options: ['helpful', 'unkind', 'friendly'],
        answer: 'unkind',
        hint: 'Adding "un-" to the front of some words creates their opposite.',
        correctFeedback: 'Well done! "Unkind" means not kind — the opposite of kind.',
        wrongFeedback: {
          helpful: '"Helpful" is a similar positive trait, not the opposite.',
          friendly: '"Friendly" is also close in meaning to kind. Look for the opposite.',
        },
      },
      {
        id: 'g-3',
        skill: 'Contrast Completion',
        prompt: '"The cheetah is fast, but the snail is ___."',
        options: ['slow', 'quick', 'loud'],
        answer: 'slow',
        hint: 'The word "but" signals a contrast (opposite!).',
        correctFeedback: 'Right! Because of "but", we need the opposite of fast, which is slow.',
        wrongFeedback: {
          quick: '"Quick" is a synonym (similar to fast). The word "but" asks for the opposite.',
          loud: '"Loud" describes sound, not speed.',
        },
      },
    ],
  },
  practise: {
    gameTitle: 'Context Swap Studio',
    gameItems: [
      {
        id: 'gm-1',
        mode: 'SAME',
        before: 'Please use ',
        target: 'polite',
        after: ' words when asking for help.',
        options: ['courteous', 'rude', 'sleepy'],
        answer: 'courteous',
        skill: 'Synonym in context',
        correctFeedback: '"Courteous" and "polite" both mean showing good manners.',
        wrongFeedback: {
          rude: '"Rude" is the opposite of polite (antonym trap!).',
          sleepy: '"Sleepy" describes energy, not manners.',
        },
      },
      {
        id: 'gm-2',
        mode: 'OPPOSITE',
        before: 'The towel is ',
        target: 'damp',
        after: ' after swimming.',
        options: ['wet', 'dry', 'soft'],
        answer: 'dry',
        skill: 'Antonym in context',
        correctFeedback: '"Damp" means slightly wet; its opposite is "dry".',
        wrongFeedback: {
          wet: '"Wet" is similar to damp (synonym trap!).',
          soft: '"Soft" describes texture, not wetness.',
        },
      },
      {
        id: 'gm-3',
        mode: 'SAME',
        before: 'Dad will ',
        target: 'repair',
        after: ' my broken bicycle chain.',
        options: ['fix', 'break', 'paint'],
        answer: 'fix',
        skill: 'Action synonym',
        correctFeedback: '"Repair" and "fix" both mean making something work again.',
        wrongFeedback: {
          break: '"Break" is the opposite of repair!',
          paint: '"Paint" changes colour, not broken parts.',
        },
      },
      {
        id: 'gm-4',
        mode: 'OPPOSITE',
        before: 'The water in the baby pool is ',
        target: 'shallow',
        after: '.',
        options: ['deep', 'warm', 'blue'],
        answer: 'deep',
        skill: 'Antonym (depth)',
        correctFeedback: '"Shallow" means not deep; its opposite is "deep".',
        wrongFeedback: {
          warm: '"Warm" describes temperature, not depth.',
          blue: '"Blue" describes colour, not depth.',
        },
      },
      {
        id: 'gm-5',
        mode: 'SAME',
        before: 'I will ',
        target: 'purchase',
        after: ' a pencil from the bookshop.',
        options: ['buy', 'sell', 'drop'],
        answer: 'buy',
        skill: 'Formal → everyday synonym',
        correctFeedback: '"Purchase" is a more formal word for "buy".',
        wrongFeedback: {
          sell: '"Sell" is the opposite action!',
          drop: '"Drop" does not fit buying at a bookshop.',
        },
      },
      {
        id: 'gm-6',
        mode: 'OPPOSITE',
        before: 'The glass jar is ',
        target: 'empty',
        after: ' — no sweets are left!',
        options: ['full', 'clear', 'small'],
        answer: 'full',
        skill: 'Antonym (amount)',
        correctFeedback: '"Empty" means nothing inside; its opposite is "full".',
        wrongFeedback: {
          clear: '"Clear" means you can see through it, not about amount.',
          small: '"Small" describes size, not how much it holds.',
        },
      },
    ],
    independent: [
      {
        id: 'ip-1',
        level: 'Warm-up',
        format: 'Multiple Choice · Synonym',
        prompt: 'Which word is similar in meaning to "neat"?',
        options: ['tidy', 'messy', 'noisy', 'slow'],
        answer: 'tidy',
        correctFeedback: 'Both "neat" and "tidy" describe something clean and in order.',
        wrongFeedback: {
          messy: '"Messy" is the opposite of neat.',
          noisy: '"Noisy" describes sound, not tidiness.',
          slow: '"Slow" describes speed, not tidiness.',
        },
      },
      {
        id: 'ip-2',
        level: 'Warm-up',
        format: 'Find the Opposite',
        prompt: '"The kitten\'s fur is soft, while the wooden table is ___."',
        options: ['hard', 'fluffy', 'smooth', 'warm'],
        answer: 'hard',
        correctFeedback: '"Hard" is the opposite texture of "soft" in this sentence.',
        wrongFeedback: {
          fluffy: '"Fluffy" is close to soft, not opposite.',
          smooth: '"Smooth" describes evenness, not firmness.',
          warm: '"Warm" describes temperature, not firmness.',
        },
      },
      {
        id: 'ip-3',
        level: 'Core',
        format: 'Odd One Out',
        prompt: 'Three words describe feeling happy in a similar way. Which word does NOT belong?',
        options: ['happy', 'glad', 'cheerful', 'gloomy'],
        answer: 'gloomy',
        correctFeedback: '"Happy", "glad", and "cheerful" are similar in meaning; "gloomy" means sad (their opposite!).',
        wrongFeedback: {
          happy: '"Happy" belongs with glad and cheerful.',
          glad: '"Glad" belongs with happy and cheerful.',
          cheerful: '"Cheerful" belongs with happy and glad.',
        },
      },
      {
        id: 'ip-4',
        level: 'Core',
        format: 'Sentence Completion',
        prompt: '"The tree bark felt rough, unlike the ___ pebbles in the stream."',
        options: ['smooth', 'bumpy', 'heavy', 'brown'],
        answer: 'smooth',
        correctFeedback: '"Unlike" tells us to pick the opposite of "rough", which is "smooth".',
        wrongFeedback: {
          bumpy: '"Bumpy" is similar to rough (synonym trap!).',
          heavy: '"Heavy" describes weight, not texture.',
          brown: '"Brown" describes colour, not texture.',
        },
      },
      {
        id: 'ip-5',
        level: 'Challenge',
        format: 'Contextual Replacement',
        prompt: 'Replace the underlined word: "I am *glad* you came to my birthday party."',
        options: ['pleased', 'upset', 'angry', 'late'],
        answer: 'pleased',
        correctFeedback: '"Pleased" keeps the warm, happy meaning of "glad" in this sentence.',
        wrongFeedback: {
          upset: '"Upset" changes the sentence to the opposite feeling.',
          angry: '"Angry" changes the sentence to an unhappy feeling.',
          late: '"Late" describes time, not feeling.',
        },
      },
      {
        id: 'ip-6',
        level: 'Challenge',
        format: 'Short Typed Response',
        inputType: 'text',
        prompt: 'Type one antonym for "break": "Do not break the toy — let us ___ it together."',
        acceptedAnswers: ['fix', 'repair', 'mend'],
        hint: 'Think of a verb meaning making a broken toy work again (starts with f or r).',
        correctFeedback: 'Great word choice! Both "fix" and "repair" are exact opposites of "break" in this sentence.',
        wrongFeedbackText: 'Not quite — think of a verb meaning to make a broken toy work again (starts with f or r).',
      },
    ],
  },
  remember: {
    summary: [
      'Synonyms (=) have similar meanings that fit the sentence.',
      'Antonyms (↔) are opposites on the same idea (size, sound, depth, texture).',
      'Always re-read the whole sentence to check meaning and grammar.',
    ],
    mistakes: [
      {
        wrong: 'An antonym of "brave" is "bold".',
        right: 'An antonym of "brave" is "afraid".',
        why: '"Bold" means the same as brave (a synonym trap!).',
      },
      {
        wrong: 'The opposite of "sleepy" is "angry".',
        right: 'The opposite of "sleepy" is "awake".',
        why: 'Opposites must compare the same idea (energy/sleep, not mood).',
      },
      {
        wrong: 'My brother is long.',
        right: 'My brother is tall.',
        why: 'Choose similar words that fit context ("tall" for height, "long" for length).',
      },
    ],
    wordBank: [
      { word: 'happy', meaning: 'feeling pleased', synonym: 'glad', antonym: 'sad', sentence: 'We were happy to visit the park.' },
      { word: 'huge', meaning: 'very big in size', synonym: 'large', antonym: 'tiny', sentence: 'A huge tree shaded the bench.' },
      { word: 'noisy', meaning: 'full of many sounds', synonym: 'loud (context)', antonym: 'quiet', sentence: 'The canteen gets noisy at noon.' },
      { word: 'tidy', meaning: 'clean and in order', synonym: 'neat', antonym: 'messy', sentence: 'Keep your pencil box tidy.' },
      { word: 'shut', meaning: 'not open', synonym: 'close', antonym: 'open', sentence: 'Please shut the gate gently.' },
      { word: 'brave', meaning: 'not afraid', synonym: 'bold', antonym: 'afraid', sentence: 'The puppy was brave in the dark room.' },
      { word: 'polite', meaning: 'having good manners', synonym: 'courteous', antonym: 'rude', sentence: 'She gave a polite answer.' },
      { word: 'damp', meaning: 'slightly wet', synonym: 'moist', antonym: 'dry', sentence: 'The grass was damp this morning.' },
      { word: 'repair', meaning: 'make work again', synonym: 'fix', antonym: 'break', sentence: 'Uncle helped repair the chair.' },
      { word: 'shallow', meaning: 'not deep', synonym: '—', antonym: 'deep', sentence: 'Toddlers swim in the shallow end.' },
    ],
    spelling: [
      { id: 'sp-1', word: 'quiet', sentence: 'Please stay ___ in the reading room.', hint: 'Syllables: qui-et (notice "-iet", not "-ite" like quite!).' },
      { id: 'sp-2', word: 'empty', sentence: 'The biscuit tin is completely ___.', hint: 'Syllables: emp-ty (remember the "p" in the middle!).' },
      { id: 'sp-3', word: 'repair', sentence: 'Can we ___ this torn book cover?', hint: 'Syllables: re-pair (sounds like a "pair" of shoes!).' },
      { id: 'sp-4', word: 'polite', sentence: 'Always be ___ when speaking to elders.', hint: 'Syllables: po-lite (ends with a silent "e"!).' },
    ],
    flips: [
      { id: 'fl-1', left: 'start', right: 'begin', answer: 'synonym', explain: 'Both mean getting something going.' },
      { id: 'fl-2', left: 'rough', right: 'smooth', answer: 'antonym', explain: 'Opposite textures (bumpy vs even).' },
      { id: 'fl-3', left: 'buy', right: 'purchase', answer: 'synonym', explain: 'Both mean paying money to get something.' },
    ],
  },
  assess: [
    {
      id: 'v01-a1',
      kind: 'synonym',
      format: 'MCQ',
      prompt: '"Mr Tan is a wealthy man who donates books to the school." Which word is a synonym for "wealthy"?',
      options: ['rich', 'poor', 'sleepy', 'careful'],
      answer: 'rich',
      correctFeedback: '"Wealthy" and "rich" both mean having a lot of money.',
      wrongFeedback: {
        poor: '"Poor" is the opposite of wealthy (antonym trap!).',
        sleepy: '"Sleepy" describes tiredness, not money.',
        careful: '"Careful" describes how someone acts, not wealth.',
      },
      trapType: { poor: 'same-opposite' },
    },
    {
      id: 'v01-a2',
      kind: 'antonym',
      format: 'MCQ',
      prompt: '"The bicycle path behind the park is narrow." Which word is an antonym (opposite) for "narrow"?',
      options: ['wide', 'thin', 'short', 'dark'],
      answer: 'wide',
      correctFeedback: '"Narrow" means not wide; its opposite is "wide".',
      wrongFeedback: {
        thin: '"Thin" is close to narrow (synonym trap!).',
        short: '"Short" describes length or height, not width.',
        dark: '"Dark" describes light, not width.',
      },
      trapType: { thin: 'same-opposite' },
    },
    {
      id: 'v01-a3',
      kind: 'synonym',
      format: 'MCQ',
      prompt: '"Rina felt frightened when the thunder boomed outside." Which word is a synonym for "frightened"?',
      options: ['scared', 'calm', 'excited', 'hungry'],
      answer: 'scared',
      correctFeedback: '"Frightened" and "scared" both mean feeling afraid.',
      wrongFeedback: {
        calm: '"Calm" is the opposite feeling (antonym trap!).',
        excited: '"Excited" does not match loud thunder fear.',
        hungry: '"Hungry" is about food, not fear.',
      },
      trapType: { calm: 'same-opposite' },
    },
    {
      id: 'v01-a4',
      kind: 'antonym',
      format: 'MCQ',
      prompt: '"The ancient bowl on the shelf is over 500 years old." Which word is an antonym (opposite) for "ancient"?',
      options: ['modern', 'old', 'heavy', 'dusty'],
      answer: 'modern',
      correctFeedback: '"Ancient" means very old; its opposite is "modern".',
      wrongFeedback: {
        old: '"Old" is similar to ancient (synonym trap!).',
        heavy: '"Heavy" describes weight, not age.',
        dusty: '"Dusty" describes cleanliness, not age.',
      },
      trapType: { old: 'same-opposite' },
    },
    {
      id: 'v01-a5',
      kind: 'synonym',
      format: 'MCQ',
      prompt: '"Could you assist your classmate with the heavy box?" Which word is a synonym for "assist"?',
      options: ['help', 'ignore', 'drop', 'tease'],
      answer: 'help',
      correctFeedback: '"Assist" is a polite way to say "help".',
      wrongFeedback: {
        ignore: '"Ignore" is the opposite of helping (antonym trap!).',
        drop: '"Drop" does not match a polite request to help.',
        tease: '"Tease" means make fun of someone, not help.',
      },
      trapType: { ignore: 'same-opposite' },
    },
    {
      id: 'v01-a6',
      kind: 'antonym',
      format: 'Typed',
      inputType: 'text',
      prompt: 'Type the antonym (opposite) of "loose": "My shoelace was loose, but Dad pulled it ___."',
      acceptedAnswers: ['tight'],
      hint: 'Think of a word meaning firm and not wobbly (starts with t).',
      correctFeedback: '"Tight" is the opposite of "loose" and fits the sentence cleanly.',
      wrongFeedbackText: 'Hint: Think of a word meaning firm and not wobbly (starts with t).',
    },
  ],
};

export function evaluatePilotPerformance(score, total, trapCount = 0) {
  if (total <= 0) return { band: 'Not Checked Yet', tone: 'neutral', message: 'Complete the 6 questions to see how you did today.' };
  if (score <= 3) {
    return {
      band: 'Needs Revision',
      tone: 'accent',
      message: trapCount >= 2
        ? 'You fell for a few same-vs-opposite traps. Review the Twin Badges (=) vs Seesaw (↔) card before retrying.'
        : 'Revisit Understand and Context Swap Studio, then try these fresh questions again.',
    };
  }
  if (score === 4) {
    return {
      band: 'Developing',
      tone: 'brand',
      message: 'Good progress today! Check the explanations for the 2 items you missed and review the Word Bank.',
    };
  }
  return {
    band: 'Strong Today',
    tone: 'success',
    message: 'Strong performance today! Come back on a later day (2+ days later) for a quick retention check.',
  };
}

export function evaluateLaterRetention(completedAt, retainedAt = null, nowMs = Date.now()) {
  if (!completedAt) {
    return {
      status: 'Not Checked Yet',
      canCheckNow: false,
      note: 'Finish today’s lesson first. Retention is checked separately 2+ days later.',
    };
  }
  const completedMs = Date.parse(completedAt);
  if (!Number.isFinite(completedMs)) {
    return {
      status: 'Due in 2+ days',
      canCheckNow: false,
      note: 'Completed today. Come back in 2+ days to confirm lasting memory.',
    };
  }
  const elapsedDays = Math.floor((nowMs - completedMs) / (24 * 60 * 60 * 1000));
  if (retainedAt && Date.parse(retainedAt) - completedMs >= 2 * 24 * 60 * 60 * 1000) {
    return {
      status: 'Retained',
      canCheckNow: true,
      note: 'Confirmed remembered on a later day (2+ days after completing this lesson).',
    };
  }
  if (elapsedDays < 2) {
    return {
      status: 'Due in 2+ days (Locked today)',
      canCheckNow: false,
      note: 'Finishing today’s lesson measures today’s performance only. Later retention unlocks 2+ days after completion.',
    };
  }
  return {
    status: 'Ready for Retention Check',
    canCheckNow: true,
    note: '2+ days have passed! Retake Show What You Know or Quick Revision Flips to confirm retention.',
  };
}
