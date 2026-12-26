import { CORE_TOPICS, MODULE_META } from '../data/moduleMeta';
import { AnimeActor } from '../components/AnimeActors';
import { AudioControl } from '../components/ui/AudioControl';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Icon } from '../components/Icons';
import { playSound } from '../utils/sound';

const PHASES = [
  { name: 'Word Meaning', desc: 'Synonyms, antonyms, and sound-alike words' },
  { name: 'Word Building', desc: 'Compounds, prefixes, roots, and contractions' },
  { name: 'Word Choice', desc: 'Context clues, feelings, and vivid description' },
  { name: 'Spelling & Usage', desc: 'Tricky spellings, idioms, and everyday words' },
];

export function WelcomePage({
  hero = 'leo',
  onSelectHero,
  soundEnabled = true,
  hasSavedProgress = false,
  completedLessonsCount = 0,
  onStart,
  onOpenDashboard,
  onSelectTopic,
}) {
  const pickHero = (id) => {
    playSound('tap', soundEnabled);
    onSelectHero?.(id);
  };

  return (
    <div className="ds-welcome-flow">
      <section className="ds-hero-grid" aria-label="Welcome to Intellia Primary 3 Vocabulary and Spelling">
        <div className="ds-hero-copy">
          <Badge tone="accent">{MODULE_META.heroEyebrow}</Badge>
          <h1 className="ds-hero-title">
            Build vocabulary, improve spelling, and become more confident in English.
          </h1>
          <p className="ds-hero-desc">
            A calm, guided Primary 3 learning program with 12 visual lessons, interactive word activities, 60 practice questions, and an AEIS-style assessment.
          </p>

          <div className="ds-hero-actions">
            <Button variant="primary" size="lg" onClick={hasSavedProgress ? onOpenDashboard : onStart}>
              <span>{hasSavedProgress ? 'Continue Learning' : 'Start Learning'}</span>
              <Icon name="arrow-right" size={18} />
            </Button>
            {hasSavedProgress ? (
              <span className="ds-hero-saved-note">
                {completedLessonsCount} of {CORE_TOPICS.length} lessons completed on this device
              </span>
            ) : null}
          </div>

          <div className="ds-pip-greeting">
            <div className="ds-pip-avatar" aria-hidden="true">
              <AnimeActor character="pip" mood="normal" size={44} />
            </div>
            <div className="ds-pip-copy">
              <span className="ds-pip-label">Pip the Owl · Study Guide</span>
              <p>{MODULE_META.tagline}</p>
            </div>
            <AudioControl
              audioId="welcome-pip"
              text={MODULE_META.tagline}
              soundEnabled={soundEnabled}
              label="Listen"
              stopLabel="Stop"
            />
          </div>
        </div>

        <div className="ds-hero-visual">
          <div className="ds-hero-image-card">
            <img
              src="./assets/hero-writing.jpg"
              alt="Primary 3 student reading a storybook beside Pip the Owl on a sunny wooden desk"
            />
          </div>

          <div className="ds-character-strip" aria-label="Choose your study companion">
            <span className="ds-character-strip-label">Optional: Choose your companion</span>
            <div className="ds-character-pills">
              {[
                { id: 'leo', name: 'Leo', note: 'Learner' },
                { id: 'mei', name: 'Mei', note: 'Explorer' },
              ].map((c) => {
                const picked = hero === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`ds-character-pill ${picked ? 'is-selected' : ''}`}
                    onClick={() => pickHero(c.id)}
                    aria-pressed={picked}
                  >
                    <AnimeActor character={c.id} mood="normal" size={34} />
                    <span>
                      <strong>{c.name}</strong>
                      <small>{c.note}</small>
                    </span>
                    {picked ? <Icon name="check-circle" size={16} className="ds-companion-check" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="ds-curriculum-section" aria-labelledby="curriculum-heading">
        <div className="ds-section-head">
          <div>
            <Badge tone="brand">Module B Syllabus</Badge>
            <h2 id="curriculum-heading" className="ds-section-title">What students will learn across 12 topics</h2>
          </div>
          <Button variant="outline" size="sm" onClick={onOpenDashboard}>
            <span>View Dashboard</span>
            <Icon name="arrow-right" size={15} />
          </Button>
        </div>

        <div className="ds-pillar-grid">
          {PHASES.map((phase) => {
            const topics = CORE_TOPICS.filter((t) => t.phase === phase.name);
            return (
              <div key={phase.name} className="ds-pillar-card">
                <div className="ds-pillar-head">
                  <h3>{phase.name}</h3>
                  <p>{phase.desc}</p>
                </div>
                <ul className="ds-topic-list">
                  {topics.map((topic) => (
                    <li key={topic.id}>
                      <button
                        type="button"
                        className="ds-topic-link"
                        onClick={() => onSelectTopic?.(topic.num - 1)}
                      >
                        <span className="ds-topic-code">{topic.code}</span>
                        <span className="ds-topic-title">{topic.title}</span>
                        <Icon name="next" size={15} className="ds-topic-arrow" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
