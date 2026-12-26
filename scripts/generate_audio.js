import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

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
  celebration: { stability: 0.25, similarity_boost: 0.65, style: 0.55, use_speaker_boost: true },
  encouragement: { stability: 0.30, similarity_boost: 0.65, style: 0.45, use_speaker_boost: true },
  question: { stability: 0.35, similarity_boost: 0.70, style: 0.35, use_speaker_boost: true },
  thinking: { stability: 0.35, similarity_boost: 0.70, style: 0.30, use_speaker_boost: true },
  statement: { stability: 0.32, similarity_boost: 0.70, style: 0.35, use_speaker_boost: true },
};

function slugify(text, idx) {
  const clean = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return `audio_${clean || 'line'}_${idx}.mp3`;
}

function toNaturalSpeech(text) {
  return String(text)
    .replace(/_{2,}/g, ' ... ')
    .replace(/\s*↔\s*/g, ', opposite of ')
    .replace(/\s+\/\s+/g, ' or ')
    .replace(/\s+/g, ' ')
    .trim();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateOne(apiKey, voiceId, rawText, style, outFile) {
  const ttsText = toNaturalSpeech(rawText);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: ttsText,
      model_id: 'eleven_multilingual_v2',
      voice_settings: STYLE_SETTINGS[style] || STYLE_SETTINGS.statement,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs ${res.status}: ${errText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length <= 500) {
    throw new Error(`Unexpected small audio payload (${buf.length} bytes)`);
  }
  fs.writeFileSync(outFile, buf);
}

async function collectAllRequired(vite) {
  const { ALL_LESSONS, getAllWordBankEntries } = await vite.ssrLoadModule('/src/data/curriculumLessons.js');
  const { MODULE_META } = await vite.ssrLoadModule('/src/data/moduleMeta.js');
  const { PRACTICE_WORLDS } = await vite.ssrLoadModule('/src/data/practiceData.js');
  const { CHALLENGE_ROUNDS } = await vite.ssrLoadModule('/src/data/challengeData.js');
  const { ASSESSMENT_ITEMS, WRITING_PERFORMANCE_TASK } = await vite.ssrLoadModule('/src/data/assessmentData.js');

  const seen = new Set();
  const list = [];
  const add = (text, style = 'statement') => {
    const t = typeof text === 'string' ? text.trim().replace(/\s+/g, ' ') : '';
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

  for (const w of PRACTICE_WORLDS) {
    add(`${w.title}. ${w.subtitle}`, 'statement');
    for (const q of w.questions) {
      add(q.question, 'question');
      add(q.hint, 'thinking');
      add(q.explanation, 'encouragement');
    }
  }
  for (const c of CHALLENGE_ROUNDS) {
    add(c.clue, 'statement');
    add(c.hint, 'thinking');
    add(c.explanation, 'encouragement');
    add(c.expected.join(' '), 'celebration');
  }
  for (const word of ['wednesday', 'tomorrow', 'necessary', 'cupboard', 'generous', 'receipt']) {
    add(word, 'statement');
  }
  for (const ex of ASSESSMENT_ITEMS) {
    add(ex.question, 'question');
    add(ex.explanation, 'encouragement');
  }
  add(WRITING_PERFORMANCE_TASK.prompt, 'statement');
  add(WRITING_PERFORMANCE_TASK.modelAnswer, 'statement');

  for (const l of ALL_LESSONS) {
    for (const b of l.discover.beats) add(b.line, 'encouragement');
    for (const g of l.learn.guided) add(g.prompt, 'question');
    for (const ip of l.practise.independent) add(ip.prompt, 'question');
    for (const sp of l.remember.spelling) add(sp.word, 'statement');
    for (const a of l.assess) add(a.prompt, 'question');
  }

  for (const wb of getAllWordBankEntries()) {
    add(`${wb.word}. ${wb.sentence}`, 'statement');
  }

  return list;
}

function writeAudioMap(audioMap) {
  const mapContent = `// Auto-generated by scripts/generate_audio.js\nexport const audioMap = ${JSON.stringify(audioMap, null, 2)};\n`;
  fs.writeFileSync(AUDIO_MAP_PATH, mapContent, 'utf8');
}

async function main() {
  const limitArgIdx = process.argv.indexOf('--limit');
  const limit = limitArgIdx !== -1 ? Number(process.argv[limitArgIdx + 1]) : Infinity;

  const env = loadEnvLocal();
  const apiKey = process.env.VITE_ELEVENLABS_API_KEY || env.VITE_ELEVENLABS_API_KEY;
  const voiceId = process.env.VITE_ELEVENLABS_VOICE_ID || env.VITE_ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) {
    console.error('Missing VITE_ELEVENLABS_API_KEY or VITE_ELEVENLABS_VOICE_ID in .env.local');
    process.exit(1);
  }

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { audioMap: existingMap } = await vite.ssrLoadModule('/src/utils/audioMap.js');
    const audioMap = { ...existingMap };
    const required = await collectAllRequired(vite);

    let reused = 0;
    const missing = [];
    for (const item of required) {
      const existingUrl = audioMap[item.text];
      const existingPath = existingUrl ? path.join(ROOT, 'public', existingUrl.replace(/^\.\//, '')) : null;
      if (existingPath && fs.existsSync(existingPath) && fs.statSync(existingPath).size > 500) {
        reused += 1;
      } else {
        missing.push(item);
      }
    }

    console.log(`Audit: ${required.length} required | ${reused} reused | ${missing.length} missing`);

    let nextIdx = Object.keys(audioMap).length;
    let generated = 0;

    for (const item of missing) {
      if (generated >= limit) break;
      const fileName = slugify(item.text, nextIdx);
      nextIdx += 1;
      const outFile = path.join(AUDIO_DIR, fileName);
      const publicPath = `./assets/audio/${fileName}`;

      if (!fs.existsSync(outFile) || fs.statSync(outFile).size <= 500) {
        await generateOne(apiKey, voiceId, item.text, item.style, outFile);
        generated += 1;
        audioMap[item.text] = publicPath;
        if (generated % 15 === 0 || generated === missing.length) {
          writeAudioMap(audioMap);
          console.log(`Generated ${generated}/${Math.min(missing.length, limit)} (total mapped: ${Object.keys(audioMap).length})`);
        }
        await sleep(180);
      } else {
        audioMap[item.text] = publicPath;
      }
    }

    writeAudioMap(audioMap);
    console.log(`Finished. Reused: ${reused}, Newly generated: ${generated}, Total entries in audioMap.js: ${Object.keys(audioMap).length}`);
  } finally {
    await vite.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
