import { useState } from 'react';
import { SceneImage } from './SceneImage';
import { playSound } from '../utils/sound';

const SCENE_HOTSPOTS = {
  'synonyms-antonyms': [
    { id: 'h1', x: 28, y: 58, label: 'Elephant', word: 'enormous = huge', note: 'Synonym: both mean very big!' },
    { id: 'h2', x: 70, y: 66, label: 'Mouse', word: 'tiny ↔ huge', note: 'Antonym: opposite in size!' },
    { id: 'h3', x: 50, y: 34, label: 'Owl', word: 'cautious = careful', note: 'Synonym: paying close attention.' },
  ],
  'homophones-confused': [
    { id: 'h1', x: 32, y: 42, label: 'Binoculars', word: 'see (eyes)', note: 'You "see" ships with your eyes.' },
    { id: 'h2', x: 64, y: 34, label: 'Ocean', word: 'sea (water)', note: '"Sea" is the deep blue ocean!' },
    { id: 'h3', x: 78, y: 62, label: 'Shop', word: 'stationery (e)', note: '"Stationery" = pens & envelopes!' },
  ],
  'compound-words': [
    { id: 'h1', x: 36, y: 56, label: 'Flower', word: 'sun + flower', note: 'Compound: sunflower!' },
    { id: 'h2', x: 42, y: 32, label: 'Butterfly', word: 'butter + fly', note: 'Compound: butterfly!' },
    { id: 'h3', x: 68, y: 26, label: 'Rainbow', word: 'rain + bow', note: 'Compound: rainbow!' },
  ],
  'prefixes-suffixes': [
    { id: 'h1', x: 22, y: 46, label: 'Front Ring', word: 'im- / mis- / un-', note: 'Prefixes attach to the FRONT!' },
    { id: 'h2', x: 76, y: 46, label: 'Back Ring', word: '-ful / -less / -ly', note: 'Suffixes attach to the BACK!' },
    { id: 'h3', x: 49, y: 62, label: 'Book', word: 'Root Word', note: 'The base word sits in the middle.' },
  ],
  'word-families-roots': [
    { id: 'h1', x: 34, y: 54, label: 'Books', word: 'read → reader', note: 'Same root: reads, reading, reader!' },
    { id: 'h2', x: 66, y: 42, label: 'Shelves', word: 'kind → kindness', note: 'Same family: kindly, kinder, unkind!' },
  ],
  'contractions-expanded': [
    { id: 'h1', x: 35, y: 50, label: 'Left Piece', word: 'do + not', note: 'First word stays whole.' },
    { id: 'h2', x: 50, y: 50, label: 'Spark', word: "Apostrophe (')", note: 'Replaces the dropped letter!' },
    { id: 'h3', x: 65, y: 50, label: 'Right Piece', word: "don't / won't", note: 'Shortened contraction form!' },
  ],
  'contextual-vocabulary': [
    { id: 'h1', x: 36, y: 56, label: 'Reader', word: 'Context Clues', note: 'Read before & after the new word!' },
    { id: 'h2', x: 68, y: 38, label: 'Library', word: 'quiet / silent', note: 'The setting gives strong meaning clues.' },
  ],
  'emotions-actions-personalities': [
    { id: 'h1', x: 28, y: 52, label: 'Sharing', word: 'generous', note: 'Trait: happy to share with friends!' },
    { id: 'h2', x: 52, y: 44, label: 'Smiling', word: 'thrilled / beamed', note: 'Emotion: very happy & excited!' },
    { id: 'h3', x: 76, y: 62, label: 'Kitten', word: 'tiptoed', note: 'Action: walked softly & quietly!' },
  ],
  'descriptive-words-expressions': [
    { id: 'h1', x: 34, y: 50, label: 'Easel', word: 'vivid colours', note: 'Sight words: golden, sparkling!' },
    { id: 'h2', x: 68, y: 64, label: 'Flowers', word: 'fragrant blossoms', note: 'Smell word: sweet & pleasant!' },
    { id: 'h3', x: 62, y: 28, label: 'Birds', word: 'chirping softly', note: 'Sound word: what you hear!' },
  ],
  'commonly-misspelled': [
    { id: 'h1', x: 46, y: 48, label: 'Magnifier', word: 'sep-A-RAT-e', note: 'Spot "a rat" inside separate!' },
    { id: 'h2', x: 64, y: 68, label: 'Tiles', word: 'ne-c-e-ss-ary', note: '1 collar (c) and 2 sleeves (ss)!' },
  ],
  'idioms-expressions': [
    { id: 'h1', x: 46, y: 64, label: 'Cake', word: '"a piece of cake"', note: 'Idiom meaning: very easy to do!' },
    { id: 'h2', x: 26, y: 42, label: 'Listener', word: '"all ears"', note: 'Idiom meaning: listening closely!' },
  ],
  'everyday-vocabulary': [
    { id: 'h1', x: 30, y: 46, label: 'Cashier', word: 'cashier · receipt', note: 'Takes payment & hands your receipt.' },
    { id: 'h2', x: 64, y: 64, label: 'Fruit', word: 'basket · price tag', note: 'Everyday market shopping words!' },
  ],
};

export function InteractiveScene({ topicId, src, alt, soundEnabled = false }) {
  const spots = SCENE_HOTSPOTS[topicId] || [];
  const [activeId, setActiveId] = useState(spots[0]?.id || null);
  const active = spots.find((s) => s.id === activeId) || spots[0] || null;

  return (
    <div className="interactive-scene-wrap">
      <div className="interactive-scene-stage">
        <SceneImage src={src} alt={alt} />
        {spots.map((s) => {
          const isOn = active?.id === s.id;
          return (
            <button
              key={s.id}
              type="button"
              className={`scene-hotspot ${isOn ? 'is-active' : ''}`}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              onClick={() => {
                playSound('tap', soundEnabled);
                setActiveId(s.id);
              }}
              aria-label={`Explore ${s.label}: ${s.word}`}
            >
              <span className="hotspot-dot" />
              <span className="hotspot-tag">{s.label}</span>
            </button>
          );
        })}
      </div>

      {active ? (
        <div className="hotspot-caption" aria-live="polite">
          <span className="hotspot-badge">{active.word}</span>
          <span className="hotspot-note">{active.note}</span>
        </div>
      ) : null}
    </div>
  );
}
