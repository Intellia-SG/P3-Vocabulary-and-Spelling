import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODULE_META } from '../src/data/moduleMeta.js';
import { LESSONS } from '../src/data/lessonsData.js';
import { PRACTICE_WORLDS } from '../src/data/practiceData.js';
import { CHALLENGE_ROUNDS } from '../src/data/challengeData.js';
import { ASSESSMENT_ITEMS, WRITING_PERFORMANCE_TASK } from '../src/data/assessmentData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');
const AUDIO_MAP_PATH = path.join(ROOT, 'src', 'utils', 'audioMap.js');

function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return out;
}

const STYLE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

function slugify(text, idx) {
  const clean = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return `audio_${clean || 'line'}_${idx}.mp3`;
}

// Collect exact strings passed to AudioButton / playAudioById across all pages
function collectPhrases() {
  const seen = new Set();
  const list = [];
  const add = (text, style = 'statement') => {
    const t = typeof text === 'string' ? text.trim() : '';
    if (!t || seen.has(t)) return;
    seen.add(t);
    list.push({ text: t, style });
  };

  add(MODULE_META.tagline, 'encouragement');
  add('Vocabulary Explorer complete! Well done!', 'celebration');
  add('Check the hint and try another answer.', 'encouragement');
  add('Congratulations! You completed this lesson.', 'celebration');
  add('Not quite right.', 'encouragement');
  add('Challenge complete! You built every sentence cleanly.', 'celebration');

  for (const lesson of LESSONS) {
    if (lesson.story) add(lesson.story.lines.join(' '), 'encouragement');
    add(`Lesson ${lesson.number}: ${lesson.title}. ${lesson.subtitle}`, 'statement');
    add(`${lesson.title}. ${lesson.intro} ${lesson.definition}`, 'statement');
    add(lesson.examples.join(' '), 'statement');
    add(lesson.mistakes.map((m) => `Avoid: ${m.wrong} Better: ${m.right} Why: ${m.why}`).join(' '), 'statement');
    add(lesson.summary.join(' '), 'statement');
    for (const sec of lesson.sections) {
      add(`${sec.title}. ${sec.points.map((pt) => `${pt.name}. ${pt.desc}`).join(' ')}`, 'statement');
    }
    for (const qc of lesson.quickChecks) {
      add(qc.question, 'question');
      add(qc.hint, 'thinking');
      add(qc.explanation, 'encouragement');
    }
  }

  for (const world of PRACTICE_WORLDS) {
    add(`${world.title}. ${world.subtitle}`, 'statement');
    for (const q of world.questions) {
      add(q.question, 'question');
      add(q.hint, 'thinking');
      add(q.explanation, 'encouragement');
    }
  }

  for (const ch of CHALLENGE_ROUNDS) {
    add(ch.clue, 'statement');
    add(ch.hint, 'thinking');
    add(ch.explanation, 'encouragement');
    add(ch.expected.join(' '), 'celebration');
  }

  for (const ex of ASSESSMENT_ITEMS) {
    add(ex.question, 'question');
    add(ex.explanation, 'encouragement');
  }

  add(WRITING_PERFORMANCE_TASK.prompt, 'statement');
  add(WRITING_PERFORMANCE_TASK.modelAnswer, 'statement');

  // Append per-beat anime episode lines & Hero Power-Up audio at the END to preserve cached indices
  for (const lesson of LESSONS) {
    if (!lesson.story) continue;
    add(lesson.story.lines[0], 'statement');
    add(lesson.story.lines[1], 'statement');
    add(lesson.story.lines[2], 'celebration');
    if (lesson.story.powerPrompt) {
      add(`${lesson.story.lines[1]} ${lesson.story.powerPrompt}`, 'question');
    }
    if (lesson.story.powerWin) {
      add(lesson.story.powerWin, 'celebration');
    }
  }

  return list;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateOne(apiKey, voiceId, text, style, outFile) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: STYLE_SETTINGS[style] || STYLE_SETTINGS.statement,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs ${res.status}: ${errText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outFile, buf);
}

async function main() {
  const env = loadEnvLocal();
  const apiKey = process.env.VITE_ELEVENLABS_API_KEY || env.VITE_ELEVENLABS_API_KEY;
  const voiceId = process.env.VITE_ELEVENLABS_VOICE_ID || env.VITE_ELEVENLABS_VOICE_ID || 'Xb7hH8MSUJpSbSDYk0k2';
  if (!apiKey) {
    console.error('Missing VITE_ELEVENLABS_API_KEY in .env.local');
    process.exit(1);
  }

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const phrases = collectPhrases();
  console.log(`Total narration phrases: ${phrases.length}`);

  const audioMap = {};
  let generated = 0;
  let skipped = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const fileName = slugify(text, i);
    const outFile = path.join(AUDIO_DIR, fileName);
    const publicPath = `./assets/audio/${fileName}`;
    audioMap[text] = publicPath;

    if (fs.existsSync(outFile) && fs.statSync(outFile).size > 500) {
      skipped += 1;
      continue;
    }

    try {
      await generateOne(apiKey, voiceId, text, style, outFile);
      generated += 1;
      if (generated % 20 === 0 || i === phrases.length - 1) {
        console.log(`Progress: ${i + 1}/${phrases.length} (generated ${generated}, cached ${skipped})`);
      }
      await sleep(350);
    } catch (err) {
      console.error(`Failed at #${i} (${fileName}): ${err.message}`);
      break;
    }
  }

  const mapContent = `// Auto-generated by scripts/generate_audio.js\nexport const audioMap = ${JSON.stringify(audioMap, null, 2)};\n`;
  fs.writeFileSync(AUDIO_MAP_PATH, mapContent, 'utf8');
  console.log(`Wrote ${Object.keys(audioMap).length} entries to src/utils/audioMap.js (generated: ${generated}, cached: ${skipped})`);
}

main();
