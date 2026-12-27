import { ALL_LESSONS, evaluateLessonRetention } from '../data/curriculumLessons';
import { CORE_TOPICS } from '../data/moduleMeta';
import { PRACTICE_WORLDS } from '../data/practiceData';
import { AnimeActor } from '../components/AnimeActors';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/Icons';
import { formatPhaseProgressLabel, getLessonPhaseSummary } from '../utils/lessonProgress';

function formatShortDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function DashboardPage({
  hero = 'leo',
  completedLessons = [],
  solvedPracticeIds = [],
  bestScore = null,
  examInProgressCount = 0,
  recentActivity = [],
  lessonStates = {},
  wordBookBookmarksCount = 0,
  openMistakesCount = 0,
  challengeProgress = {},
  onOpenLesson,
  onOpenLessons,
  onOpenRevision,
  onOpenPractice,
  onOpenChallenge,
  onOpenQuiz,
  onOpenProgress,
}) {
  const heroName = hero === 'mei' ? 'Mei' : 'Leo';
  const totalLessons = CORE_TOPICS.length;
  const totalPractice = PRACTICE_WORLDS.reduce((sum, w) => sum + w.questions.length, 0);
  const nextLessonIdx = CORE_TOPICS.findIndex((t) => !completedLessons.includes(t.id));
  const currentIdx = nextLessonIdx === -1 ? 0 : nextLessonIdx;
  const currentTopic = CORE_TOPICS[currentIdx];
  const currentLessonFull = ALL_LESSONS[currentIdx];
  const currentSaved = lessonStates[currentTopic.id] || {};
  const currentPhase = typeof currentSaved?.phaseIdx === 'number' ? currentSaved.phaseIdx : 0;
  const currentSummary = getLessonPhaseSummary(currentLessonFull, currentSaved, {
    legacyCompleted: completedLessons.includes(currentTopic.id),
  });
  const hasStartedCurrent = currentSummary.hasStarted;
  const allLessonsDone = completedLessons.length >= totalLessons;
  const currentWorld = PRACTICE_WORLDS.find((w) => w.topicId === currentTopic.id);
  const currentWorldSolved = currentWorld
    ? currentWorld.questions.filter((q) => solvedPracticeIds.includes(q.id)).length
    : 0;
  const currentWorldTotal = currentWorld ? currentWorld.questions.length : 5;
  const hasStarted = completedLessons.length > 0 || solvedPracticeIds.length > 0 || bestScore !== null || examInProgressCount > 0 || hasStartedCurrent;

  const dueRetentionCount = ALL_LESSONS.filter((l) => {
    const s = lessonStates[l.id];
    return evaluateLessonRetention(s?.completedAt, s?.retainedAt).canCheckNow && !s?.retainedAt;
  }).length;

  const challengesDone = [challengeProgress.builderDone, challengeProgress.scrambleDone, challengeProgress.matchDone].filter(Boolean).length;

  const recommended = openMistakesCount >= 3
    ? {
        title: `Review ${openMistakesCount} saved mistake${openMistakesCount === 1 ? '' : 's'}`,
        desc: 'Turn tricky errors into confident wins before moving ahead.',
        actionLabel: 'Review Mistakes',
        onAction: onOpenRevision,
      }
    : allLessonsDone
    ? bestScore === null
      ? {
          title: 'Take the Module B Assessment',
          desc: 'Check how ready you are across all 12 vocabulary and spelling topics.',
          actionLabel: 'Start Assessment',
          onAction: onOpenQuiz,
        }
      : {
          title: 'Review Word Book & Practice Remaining Sets',
          desc: `${solvedPracticeIds.length} of ${totalPractice} practice questions solved so far.`,
          actionLabel: 'Open Practice Sets',
          onAction: onOpenPractice,
        }
    : {
        title: `${hasStartedCurrent ? 'Resume' : 'Start'} ${currentTopic.code}: ${currentTopic.title}`,
        desc: hasStartedCurrent
          ? `Continue at Phase ${currentPhase + 1} of 6 (${currentLessonFull?.phases?.[currentPhase]?.label || 'Discover'}).`
          : currentTopic.summary,
        actionLabel: hasStartedCurrent ? 'Resume Lesson' : 'Start Lesson',
        onAction: () => onOpenLesson?.(currentIdx),
      };

  const missions = [
    {
      id: 'm-lesson',
      title: allLessonsDone ? 'All 12 lessons completed' : `${hasStartedCurrent ? 'Finish' : 'Complete'} ${currentTopic.code}: ${currentTopic.title}`,
      meta: allLessonsDone
        ? 'Great work finishing the syllabus'
        : hasStartedCurrent
        ? `Currently at Phase ${currentPhase + 1} of 6`
        : `Lesson ${currentTopic.num} of ${totalLessons}`,
      done: allLessonsDone,
      onClick: () => (allLessonsDone ? onOpenLessons?.() : onOpenLesson?.(currentIdx)),
    },
    {
      id: 'm-revision',
      title: openMistakesCount > 0 ? `Fix ${openMistakesCount} item${openMistakesCount === 1 ? '' : 's'} in Mistake Review` : 'Check My Word Book & Saved Words',
      meta: dueRetentionCount > 0 ? `${dueRetentionCount} retention check(s) ready` : `${wordBookBookmarksCount} word(s) saved for quick revision`,
      done: openMistakesCount === 0 && wordBookBookmarksCount > 0,
      onClick: onOpenRevision,
    },
    {
      id: 'm-practice',
      title: currentWorldSolved >= currentWorldTotal
        ? `All ${currentWorldTotal} ${currentTopic.code} practice questions solved`
        : `Solve ${currentTopic.code} practice questions`,
      meta: `${currentWorldSolved} / ${currentWorldTotal} solved in this topic`,
      done: currentWorldSolved >= currentWorldTotal,
      onClick: onOpenPractice,
    },
    {
      id: 'm-exam',
      title: bestScore !== null ? `Assessment completed (Best: ${bestScore}/12)` : examInProgressCount > 0 ? `Resume assessment (${examInProgressCount}/12 answered)` : 'Complete the Module B Assessment',
      meta: bestScore !== null ? 'View your score snapshot or retake' : '12 questions + untimed bonus writing task',
      done: bestScore !== null,
      onClick: onOpenQuiz,
    },
  ];

  return (
    <div className="ds-dashboard">
      <section className="v2-page-hero is-violet" aria-label="Student learning dashboard summary">
        <div className="ds-banner-copy" style={{ flex: '1 1 360px' }}>
          <Badge tone={hasStarted ? 'brand' : 'accent'}>
            {hasStarted ? 'Continue Learning' : 'Ready to Begin'}
          </Badge>
          <h1 className="ds-page-title">
            {hasStarted ? `Welcome back, ${heroName}` : `Hello, ${heroName}`}
          </h1>
          <p className="ds-page-subtitle">
            {hasStarted
              ? `${completedLessons.length} of ${totalLessons} lessons completed and ${solvedPracticeIds.length} of ${totalPractice} practice questions solved.`
              : 'Start with Lesson 1 to build vocabulary and spelling step by step across all 12 Primary 3 topics.'}
          </p>
          <div className="ds-banner-actions" style={{ marginTop: 18 }}>
            <button type="button" className="v2-btn v2-btn-amber" onClick={recommended.onAction}>
              <span>{recommended.actionLabel}</span>
              <Icon name="arrow-right" size={16} />
            </button>
            <button type="button" className="v2-btn v2-btn-glass" onClick={onOpenLessons}>
              <span>Browse All 12 Lessons</span>
            </button>
          </div>
        </div>

        <div className="v2-dash-companions" aria-hidden="true">
          <img src="./assets/v2/pip-v2.jpg" alt="" className="v2-dash-pip" />
          <div className="v2-dash-hero-avatar">
            <AnimeActor character={hero} mood={hasStarted ? 'excited' : 'normal'} size={58} />
          </div>
        </div>
      </section>

      <section className="ds-stats-grid" aria-label="Real learning progress">
        <Card padding="md" className="ds-stat-card is-kpi-violet">
          <div className="ds-stat-head">
            <span className="ds-stat-label">Lessons Completed</span>
            <span className="ds-stat-icon is-brand" aria-hidden="true"><Icon name="book" size={18} /></span>
          </div>
          <div className="ds-stat-value">{completedLessons.length} <span>/ {totalLessons}</span></div>
          <ProgressBar value={completedLessons.length} max={totalLessons} tone="brand" size="sm" />
        </Card>

        <Card padding="md" className="ds-stat-card is-kpi-teal">
          <div className="ds-stat-head">
            <span className="ds-stat-label">Practice Completion</span>
            <span className="ds-stat-icon is-teal" aria-hidden="true"><Icon name="compass" size={18} /></span>
          </div>
          <div className="ds-stat-value">{solvedPracticeIds.length} <span>/ {totalPractice}</span></div>
          <ProgressBar value={solvedPracticeIds.length} max={totalPractice} tone="teal" size="sm" />
        </Card>

        <Card padding="md" className="ds-stat-card is-kpi-amber">
          <div className="ds-stat-head">
            <span className="ds-stat-label">Best Assessment</span>
            <span className="ds-stat-icon is-accent" aria-hidden="true"><Icon name="award" size={18} /></span>
          </div>
          <div className="ds-stat-value">
            {bestScore !== null ? (
              <>{bestScore} <span>/ 12</span></>
            ) : (
              <span className="ds-stat-empty">{examInProgressCount > 0 ? `${examInProgressCount}/12 saved` : 'Not taken'}</span>
            )}
          </div>
          <ProgressBar value={bestScore ?? examInProgressCount} max={12} tone="accent" size="sm" />
        </Card>
      </section>

      <section className="ds-dash-two-col">
        <Card padding="md" className="ds-current-lesson-card">
          <div className="ds-card-eyebrow-row">
            <Badge tone="brand">{allLessonsDone ? 'Module Reviewed' : 'Current Lesson'}</Badge>
            <span className="ds-muted-meta">{currentTopic.code} · {currentTopic.phase}</span>
          </div>
          <div className="ds-current-lesson-media">
            <img src={currentTopic.image} alt={`${currentTopic.title} lesson illustration`} />
          </div>
          <h2 className="ds-card-title">{currentTopic.title}</h2>
          <p className="ds-card-desc">{currentTopic.summary}</p>
          <ProgressBar
            value={completedLessons.includes(currentTopic.id) ? 6 : currentSummary.completedCount}
            max={6}
            label={
              completedLessons.includes(currentTopic.id)
                ? `Completed · Topic practice ${currentWorldSolved}/${currentWorldTotal}`
                : hasStartedCurrent
                ? formatPhaseProgressLabel(currentSummary, currentLessonFull, currentPhase)
                : `Topic practice (${currentWorldSolved}/${currentWorldTotal})`
            }
            tone={completedLessons.includes(currentTopic.id) ? 'success' : 'brand'}
            size="sm"
          />
          <div className="ds-card-footer">
            <Button variant="primary" size="sm" onClick={() => onOpenLesson?.(currentIdx)}>
              <span>{completedLessons.includes(currentTopic.id) ? 'Revisit Lesson' : hasStartedCurrent ? 'Resume Lesson' : 'Open Lesson'}</span>
              <Icon name="arrow-right" size={15} />
            </Button>
            <Button variant="outline" size="sm" onClick={onOpenPractice}>
              <span>Practice Topic</span>
            </Button>
          </div>
        </Card>

        <Card padding="md" className="ds-mission-card">
          <div className="ds-card-eyebrow-row">
            <Badge tone="accent">Today’s Mission</Badge>
            <span className="ds-muted-meta">{missions.filter((m) => m.done).length} / {missions.length} done</span>
          </div>
          <h2 className="ds-card-title">Recommended next steps</h2>
          <ul className="ds-mission-list">
            {missions.map((m) => (
              <li key={m.id}>
                <button type="button" className={`ds-mission-row ${m.done ? 'is-done' : ''}`} onClick={m.onClick}>
                  <span className="ds-mission-check" aria-hidden="true">
                    {m.done ? <Icon name="check" size={14} /> : null}
                  </span>
                  <span className="ds-mission-text">
                    <strong>{m.title}</strong>
                    <small>{m.meta}</small>
                  </span>
                  <Icon name="next" size={16} className="ds-topic-arrow" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section className="ds-quick-grid" aria-label="Study modes">
        <button type="button" className="ds-quick-card" onClick={onOpenRevision}>
          <span className="ds-quick-icon is-brand" aria-hidden="true"><Icon name="bookmark" size={20} /></span>
          <span className="ds-quick-copy">
            <strong>My Word Book &amp; Review</strong>
            <small>{wordBookBookmarksCount} saved · {openMistakesCount} mistake(s) to review</small>
          </span>
          <Icon name="arrow-right" size={16} className="ds-topic-arrow" />
        </button>

        <button type="button" className="ds-quick-card" onClick={onOpenPractice}>
          <span className="ds-quick-icon is-teal" aria-hidden="true"><Icon name="compass" size={20} /></span>
          <span className="ds-quick-copy">
            <strong>Practice Sets</strong>
            <small>{totalPractice} guided questions with hints and audio</small>
          </span>
          <Icon name="arrow-right" size={16} className="ds-topic-arrow" />
        </button>

        <button type="button" className="ds-quick-card" onClick={onOpenChallenge}>
          <span className="ds-quick-icon is-accent" aria-hidden="true"><Icon name="gamepad" size={20} /></span>
          <span className="ds-quick-copy">
            <strong>Word Games</strong>
            <small>{challengesDone}/3 games completed (Builder, Scramble, Pairs)</small>
          </span>
          <Icon name="arrow-right" size={16} className="ds-topic-arrow" />
        </button>

        <button type="button" className="ds-quick-card" onClick={onOpenQuiz}>
          <span className="ds-quick-icon is-success" aria-hidden="true"><Icon name="check-circle" size={20} /></span>
          <span className="ds-quick-copy">
            <strong>Assessment</strong>
            <small>12 exam questions plus untimed writing task</small>
          </span>
          <Icon name="arrow-right" size={16} className="ds-topic-arrow" />
        </button>

        <button type="button" className="ds-quick-card" onClick={onOpenProgress}>
          <span className="ds-quick-icon is-neutral" aria-hidden="true"><Icon name="award" size={20} /></span>
          <span className="ds-quick-copy">
            <strong>Progress &amp; Certificate</strong>
            <small>Track finished lessons and unlock completion certificate</small>
          </span>
          <Icon name="arrow-right" size={16} className="ds-topic-arrow" />
        </button>
      </section>

      <Card padding="md">
        <div className="ds-card-eyebrow-row" style={{ marginBottom: 12 }}>
          <h2 className="ds-card-title" style={{ margin: 0 }}>Recent Activity</h2>
          <span className="ds-muted-meta">Saved on this device</span>
        </div>
        {recentActivity.length === 0 ? (
          <EmptyState
            icon="clock"
            title="No activity recorded yet"
            description="Complete a lesson, solve a practice question, or submit the assessment to see your real progress log here."
            action={
              <Button variant="outline" size="sm" onClick={() => onOpenLesson?.(0)}>
                Start Lesson 1
              </Button>
            }
          />
        ) : (
          <ul className="ds-activity-list">
            {recentActivity.slice(0, 6).map((item) => (
              <li key={item.id} className="ds-activity-row">
                <span className="ds-activity-dot" aria-hidden="true" />
                <span className="ds-activity-label">{item.label}</span>
                <span className="ds-activity-date">{formatShortDate(item.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
