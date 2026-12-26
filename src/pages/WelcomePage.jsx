import { CORE_TOPICS, MODULE_META } from '../data/moduleMeta';
import { AnimeActor } from '../components/AnimeActors';
import { AudioControl } from '../components/ui/AudioControl';
import { Icon } from '../components/Icons';
import { playSound } from '../utils/sound';

const ISLANDS = [
  {
    num: '01',
    name: 'Word Meaning',
    tone: 'violet',
    icon: 'scale',
    desc: 'Synonyms, antonyms, and sound-alike words',
  },
  {
    num: '02',
    name: 'Word Building',
    tone: 'teal',
    icon: 'link',
    desc: 'Compounds, prefixes, roots, and contractions',
  },
  {
    num: '03',
    name: 'Word Choice',
    tone: 'coral',
    icon: 'spark',
    desc: 'Context clues, feelings, and vivid description',
  },
  {
    num: '04',
    name: 'Spelling & Usage',
    tone: 'amber',
    icon: 'award',
    desc: 'Tricky spellings, idioms, and everyday words',
  },
];

const HIGHLIGHTS = [
  {
    tone: 'violet',
    icon: 'book',
    title: '6-Phase Guided Lessons',
    desc: 'Discover, Understand, Learn Together, Play & Practise, Remember, and Show What You Know.',
  },
  {
    tone: 'teal',
    icon: 'sound-on',
    title: 'Natural ElevenLabs Voice',
    desc: 'Clear studio narration for stories, word banks, practice prompts, and spelling checks.',
  },
  {
    tone: 'coral',
    icon: 'bookmark',
    title: 'Smart Word Book & Review',
    desc: 'Save tricky words, practise mistakes again, and revisit concepts two days later.',
  },
];

export function WelcomePage({
  hero = 'leo',
  onSelectHero,
  soundEnabled = true,
  hasSavedProgress = false,
  completedLessons = [],
  completedLessonsCount = 0,
  onStart,
  onOpenDashboard,
  onSelectTopic,
}) {
  const pickHero = (id) => {
    playSound('tap', soundEnabled);
    onSelectHero?.(id);
  };

  const primaryCtaLabel = hasSavedProgress ? 'Continue Learning' : 'Start Learning';
  const primaryAction = hasSavedProgress ? onOpenDashboard : onStart;

  return (
    <div className="v2-welcome-wrap">
      {/* ===== Hero Stage + Overlapping Pip Voice Bridge ===== */}
      <div className="v2-hero-stage-outer">
        <section className="v2-hero-stage" aria-label="Welcome to Intellia Primary 3 Vocabulary and Spelling">
          <div className="v2-hero-left">
            <span className="v2-hero-pill">
              <Icon name="spark" size={14} />
              <span>{MODULE_META.heroEyebrow}</span>
            </span>

            <h1 className="v2-hero-h1">
              Build vocabulary, improve spelling, and become more{' '}
              <span className="v2-hero-accent-word">confident</span> in English.
            </h1>

            <p className="v2-hero-sub">
              A warm, story-led Primary 3 studio with 12 interactive lessons, word-building games, typed spelling checks, and an AEIS-style assessment.
            </p>

            <div className="v2-hero-cta-row">
              <button type="button" className="v2-btn v2-btn-amber v2-btn-lg" onClick={primaryAction}>
                <span>{primaryCtaLabel}</span>
                <Icon name="arrow-right" size={19} />
              </button>
              <button type="button" className="v2-btn v2-btn-glass" onClick={onOpenDashboard}>
                <Icon name="grid" size={17} />
                <span>View Dashboard</span>
              </button>
            </div>

            <div className="v2-hero-highlights">
              <span>
                <span className="v2-check-dot" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                12 Six-Phase Lessons
              </span>
              <span>
                <span className="v2-check-dot" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                Natural Studio Audio
              </span>
              <span>
                <span className="v2-check-dot" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                {hasSavedProgress
                  ? `${completedLessonsCount} of ${CORE_TOPICS.length} lessons completed`
                  : 'Progress Saved on Device'}
              </span>
            </div>
          </div>

          <div className="v2-hero-right">
            <div className="v2-art-frame">
              <span className="v2-sticker v2-sticker-teal">
                <Icon name="book" size={14} />
                <span>12 Story Lessons</span>
              </span>
              <img
                src="./assets/v2/hero-v2.jpg"
                alt="An open storybook glowing softly with pastel word blocks, a friendly owl in an amber scarf, a teal magnifying glass, and a coral quill"
              />
              <span className="v2-sticker v2-sticker-coral">
                <Icon name="sound-on" size={14} />
                <span>Voice Guided</span>
              </span>
            </div>
          </div>
        </section>

        {/* Overlapping Warm Cream Pip Greeting Ribbon */}
        <aside className="v2-pip-bridge" aria-label="Pip the Owl welcome message and study companion">
          <div className="v2-pip-left">
            <img
              src="./assets/v2/pip-v2.jpg"
              alt="Pip the Owl, your friendly study guide"
              className="v2-pip-portrait"
            />
            <div className="v2-pip-text">
              <span className="v2-pip-eyebrow">
                <Icon name="spark" size={12} />
                <span>Pip the Owl · Study Guide</span>
              </span>
              <p>{MODULE_META.tagline}</p>
            </div>
          </div>

          <div className="v2-pip-controls">
            <AudioControl
              audioId="welcome-pip"
              text={MODULE_META.tagline}
              soundEnabled={soundEnabled}
              label="Listen"
              stopLabel="Stop"
              v2
            />

            <div className="v2-companion-switch" role="group" aria-label="Choose your study companion">
              {[
                { id: 'leo', name: 'Leo' },
                { id: 'mei', name: 'Mei' },
              ].map((c) => {
                const active = hero === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`v2-comp-btn ${active ? 'is-active' : ''}`}
                    onClick={() => pickHero(c.id)}
                    aria-pressed={active}
                  >
                    <span className={`v2-comp-avatar ${c.id === 'mei' ? 'is-mei' : ''}`} aria-hidden="true">
                      <AnimeActor character={c.id} mood="normal" size={28} />
                    </span>
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* ===== Open Editorial Feature Trio ===== */}
      <section className="v2-features-trio" aria-label="Why students enjoy learning here">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="v2-feature-item">
            <div className={`v2-feature-icon is-${item.tone}`} aria-hidden="true">
              <Icon name={item.icon} size={24} />
            </div>
            <div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ===== 4 Color-Drenched Story Islands (12 Topics) ===== */}
      <section className="v2-journey-section" aria-labelledby="v2-curriculum-heading">
        <div className="v2-section-header">
          <div>
            <span className="v2-section-kicker">
              <Icon name="map" size={14} />
              <span>Module B Learning Map</span>
            </span>
            <h2 id="v2-curriculum-heading" className="v2-section-h2">
              Explore all 12 vocabulary &amp; spelling lessons
            </h2>
            <p className="v2-section-sub">
              Pick any lesson island below to jump straight in, or open the dashboard for your full study plan.
            </p>
          </div>

          <button type="button" className="v2-btn v2-btn-cream v2-btn-sm" onClick={onOpenDashboard}>
            <span>Open Full Dashboard</span>
            <Icon name="arrow-right" size={15} />
          </button>
        </div>

        <div className="v2-island-grid">
          {ISLANDS.map((island) => {
            const topics = CORE_TOPICS.filter((t) => t.phase === island.name);
            return (
              <div key={island.name} className={`v2-island is-${island.tone}`}>
                <span className="v2-island-watermark" aria-hidden="true">{island.num}</span>

                <div className="v2-island-head">
                  <div className="v2-island-icon" aria-hidden="true">
                    <Icon name={island.icon} size={22} />
                  </div>
                  <div>
                    <h3>{island.name}</h3>
                    <p>{island.desc}</p>
                  </div>
                </div>

                <ul className="v2-island-topics">
                  {topics.map((topic) => {
                    const isDone = completedLessons.includes(topic.id);
                    return (
                      <li key={topic.id}>
                        <button
                          type="button"
                          className="v2-island-btn"
                          onClick={() => onSelectTopic?.(topic.num - 1)}
                        >
                          <span className={`v2-island-code ${isDone ? 'is-done' : ''}`}>
                            {isDone ? <Icon name="check" size={16} /> : topic.code}
                          </span>
                          <span className="v2-island-title">{topic.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== Warm Bottom Invitation Band ===== */}
      <section className="v2-bottom-banner" aria-label="Begin your first lesson">
        <div>
          <h2>Ready to start today’s word adventure?</h2>
          <p>
            Begin with V-01: Synonyms &amp; Antonyms, or return to your saved progress right where you left off.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button type="button" className="v2-btn v2-btn-violet" onClick={() => onSelectTopic?.(0)}>
            <Icon name="play" size={16} />
            <span>Open Lesson V-01</span>
          </button>
          <button type="button" className="v2-btn v2-btn-cream" onClick={onOpenDashboard}>
            <span>Go to Dashboard</span>
          </button>
        </div>
      </section>
    </div>
  );
}
