import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { audioMap } from '../src/utils/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = path.resolve(__dirname, '..', 'public', 'assets', 'audio');

if (!fs.existsSync(AUDIO_DIR)) {
  console.log('No audio directory found.');
  process.exit(0);
}

const activeFiles = new Set(Object.values(audioMap).map((p) => path.basename(p)));
let removed = 0;
for (const file of fs.readdirSync(AUDIO_DIR)) {
  if (file.endsWith('.mp3') && !activeFiles.has(file)) {
    fs.unlinkSync(path.join(AUDIO_DIR, file));
    removed += 1;
  }
}
console.log(`Cleaned ${removed} orphaned .mp3 file(s).`);
