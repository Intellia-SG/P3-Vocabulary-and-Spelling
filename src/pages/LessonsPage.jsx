import { useState } from 'react';
import { ALL_LESSONS, evaluateLessonPerformance, evaluateLessonRetention } from '../data/curriculumLessons';
import { CORE_TOPICS } from '../data/moduleMeta';
import { PRACTICE_WORLDS } from '../data/practiceData';
import { SixPhaseLesson } from '../components/lesson/SixPhaseLesson';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Icon } from '../components/Icons';
import { playSound, stopNarration } from '../utils/sound';
import { formatPhaseProgressLabel, getLessonPhaseSummary } from '../utils/lessonProgress';

const STRAND_TONES = {
  'Word Meaning': 'violet',
  'Word Building': 'teal',
  'Word Choice': 'coral',
  'Spelling & Usage': 'amber',
};

const PHASE_FILTERS = [
  { id: 'ALL', label: 'All 12 Lessons' },
  { id: 'Word Meaning', label: 'Word Meaning' },
  { id: 'Word Building', label: 'Word Building' },
  { id: 'Word Choice', label: 'Word Choice' },
  { id: 'Spelling & Usage', label: 'Spelling & Usage' },
];

export function LessonsPage({
  hero = 'leo',
  soundEnabled,
  sceneAutoPlay = false,
  onSceneAutoPlayChange,
  selectedLessonIdx,
  onSelectLessonIdx,
  completedLessons = [],
  solvedPracticeIds = [],
  lessonStates = {},
  onSaveLessonState,
  onLessonComplete,
  onOpenPractice,
  onOpenRevision,
  onOpenChallenge,
  onOpenQuiz,
  onRecordMistake,
  wordBookBookmarks = [],
  onToggleBookmark,
}) {
  const [phaseFilter, setPhaseFilter] = useState('ALL');
  const lesson = selectedLessonIdx !== null ? ALL_LESSONS[selectedLessonIdx] : null;

  if (!lesson) {
    const visibleTopics = CORE_TOPICS.filter((t) => phaseFilter === 'ALL' || t.phase === phaseFilter);
    const firstUndoneIdx = CORE_TOPICS.findIndex((t) => !completedLessons.includes(t.id));

    return (
      <section className="ds-lessons-hub" aria-label="All 12 Primary 3 Lessons">
        <div className="v2-page-hero is-violet">
          <div style={{ flex: '1 1 360px' }}>
            <Badge tone="brand">Structured 6-Phase Curriculum</Badge>
            <h1 className="ds-page-title">Primary 3 Vocabulary &amp; Spelling Lessons</h1>
            <p className="ds-page-subtitle">
              Each lesson teaches through Discover, Understand, Learn Together, Play &amp; Practise, Remember, and Show What You Know.
            </p>
          </div>
          <div className="ds-banner-actions">
            <button type="button" className="v2-btn v2-btn-glass v2-btn-sm" onClick={onOpenRevision}>
              <Icon name="bookmark" size={16} />
              <span>Word Book</span>
            </button>
            <button type="button" className="v2-btn v2-btn-glass v2-btn-sm" onClick={onOpenPractice}>
              <Icon name="compass" size={16} />
              <span>Practice</span>
            </button>
            <button type="button" className="v2-btn v2-btn-amber v2-btn-sm" onClick={onOpenQuiz}>
              <Icon name="check-circle" size={16} />
              <span>Assessment</span>
            </button>
          </div>
        </div>

        <Card padding="sm" className="ds-filter-bar">
          <div className="ds-filter-pills" role="tablist" aria-label="Filter lessons by strand">
            {PHASE_FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={phaseFilter === tab.id}
                className={`ds-btn ds-btn-sm ${phaseFilter === tab.id ? 'ds-btn-primary' : 'ds-btn-outline'}`}
                onClick={() => {
                  playSound('tap', soundEnabled);
                  setPhaseFilter(tab.id);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="ds-muted-meta">{completedLessons.length} / {CORE_TOPICS.length} completed</span>
        </Card>

        <div className="ds-lessons-grid">
          {visibleTopics.map((topicMeta) => {
            const idx = topicMeta.num - 1;
            const fullLesson = ALL_LESSONS[idx];
            const saved = lessonStates[topicMeta.id] || null;
            const done = completedLessons.includes(topicMeta.id);
            const isNext = idx === (firstUndoneIdx === -1 ? 0 : firstUndoneIdx);
            const world = PRACTICE_WORLDS.find((w) => w.topicId === topicMeta.id);
            const worldSolved = world ? world.questions.filter((q) => solvedPracticeIds.includes(q.id)).length : 0;
            const worldTotal = world ? world.questions.length : 5;

            const savedPhaseIdx = typeof saved?.phaseIdx === 'number' ? saved.phaseIdx : 0;
            const summary = getLessonPhaseSummary(fullLesson, saved, { legacyCompleted: done });
            const inProgress = !done && summary.hasStarted;
            const retention = evaluateLessonRetention(saved?.completedAt, saved?.retainedAt);

            let checkScore = null;
            if (saved?.assessSubmitted && fullLesson?.assess) {
              checkScore = fullLesson.assess.filter((q) => {
                const raw = saved.assessAnswers?.[q.id];
                if (q.inputType === 'text') {
                  return (q.acceptedAnswers || []).some(
                    (a) => String(a).toLowerCase() === String(raw || '').trim().replace(/[\u2018\u2019]/g, "'").toLowerCase()
                  );
                }
                return raw === q.answer;
              }).length;
            }
            const perf = checkScore !== null ? evaluateLessonPerformance(checkScore, fullLesson.assess.length, 0) : null;
            const badgeTone = done ? 'success' : summary.skippedCount > 0 || inProgress || isNext ? 'accent' : 'neutral';
            const badgeLabel = done
              ? 'Completed'
              : inProgress
              ? summary.skippedCount > 0
                ? `${summary.completedCount}/6 · ${summary.skippedCount} Skipped`
                : `In Progress (${summary.completedCount}/6)`
              : isNext
              ? 'Recommended Next'
              : topicMeta.phase;

            return (
              <Card
                key={topicMeta.id}
                padding="md"
                className={`ds-lesson-card is-strand-${STRAND_TONES[topicMeta.phase] || 'violet'} ${done ? 'is-done' : ''} ${isNext ? 'is-current' : ''}`}
              >
                <div className="ds-lesson-media">
                  <img src={topicMeta.image} alt={`${topicMeta.title} illustration`} />
                  <span className="ds-lesson-code-tag">{topicMeta.code}</span>
                </div>

                <div className="ds-lesson-body">
                  <div className="ds-card-eyebrow-row">
                    <Badge tone={badgeTone}>{badgeLabel}</Badge>
                    <span className="ds-muted-meta">{fullLesson.estimatedTime.split(' (')[0]}</span>
                  </div>

                  <h2 className="ds-card-title">{topicMeta.title}</h2>
                  <p className="ds-card-desc">{topicMeta.summary}</p>

                  <div className="ds-lesson-meta-rows">
                    <ProgressBar
                      value={done ? 6 : summary.completedCount}
                      max={6}
                      label={done && !summary.hasAnyMeta ? '6 / 6 phases complete' : formatPhaseProgressLabel(summary, fullLesson, savedPhaseIdx)}
                      tone={done ? 'success' : 'brand'}
                      size="sm"
                    />
                    <div className="ds-lesson-chips">
                      <span className="ds-mini-stat">Practice {worldSolved}/{worldTotal}</span>
                      {perf ? <span className="ds-mini-stat">Check {checkScore}/6 · {perf.band}</span> : null}
                      {done ? <span className="ds-mini-stat">{retention.status}</span> : null}
                    </div>
                  </div>
                </div>

                <div className="ds-card-footer">
                  <Button
                    variant={done ? 'outline' : 'primary'}
                    size="sm"
                    onClick={() => {
                      stopNarration();
                      playSound('tap', soundEnabled);
                      onSelectLessonIdx(idx);
                    }}
                  >
                    <span>{done ? 'Revisit Lesson' : inProgress ? 'Resume Lesson' : 'Start Lesson'}</span>
                    <Icon name="arrow-right" size={15} />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <SixPhaseLesson
      lesson={lesson}
      hero={hero}
      soundEnabled={soundEnabled}
      sceneAutoPlay={sceneAutoPlay}
      onSceneAutoPlayChange={onSceneAutoPlayChange}
      isLessonMarkedComplete={completedLessons.includes(lesson.id)}
      savedState={lessonStates[lesson.id] || null}
      onSaveState={(nextState) => onSaveLessonState?.(lesson.id, nextState)}
      onBackToLessons={() => onSelectLessonIdx(null)}
      onLessonComplete={onLessonComplete}
      hasNextLesson={selectedLessonIdx < ALL_LESSONS.length - 1}
      onNextLesson={() => onSelectLessonIdx(selectedLessonIdx + 1)}
      onOpenPractice={onOpenPractice}
      onOpenRevision={onOpenRevision}
      onRecordMistake={onRecordMistake}
      wordBookBookmarks={wordBookBookmarks}
      onToggleBookmark={onToggleBookmark}
    />
  );
}
