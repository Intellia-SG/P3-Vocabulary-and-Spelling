import { useState } from 'react';
import { ALL_LESSONS, evaluateLessonPerformance } from '../data/curriculumLessons';
import { CORE_TOPICS } from '../data/moduleMeta';
import { WRITING_PERFORMANCE_TASK } from '../data/assessmentData';
import { Icon } from '../components/Icons';
import { AudioButton } from '../components/AudioButton';
import { Badge } from '../components/ui/Badge';

export function ResultsPage({
  soundEnabled,
  result,
  completedLessons = [],
  lessonStates = {},
  practiceProgress = { firstAttemptCorrect: [], attemptedIds: [] },
  solvedPracticeIds = [],
  writingDraft = '',
  writingChecklist = [],
  onRetry,
  onOpenLesson,
  onReviewLessons,
  onOpenRevision,
  onOpenPractice,
  onClaimBadge,
}) {
  const [filter, setFilter] = useState('all');
  const [parentView, setParentView] = useState(false);

  const { total, correct, wrong, percentage, byTopic, details } = result;
  const allLessonsDone = completedLessons.length >= CORE_TOPICS.length;
  const badgeReady = allLessonsDone && percentage >= 70;

  const gradeBand =
    percentage >= 85 ? 'Distinction' : percentage >= 70 ? 'Merit' : percentage >= 50 ? 'Developing' : 'Keep Practising';
  const bandColor = percentage >= 70 ? '#0f766e' : percentage >= 50 ? '#5b49db' : '#9a4a04';

  const strongTopics = CORE_TOPICS.filter((t) => byTopic[t.id]?.correct === byTopic[t.id]?.total && byTopic[t.id]?.total > 0);
  const weakTopics = CORE_TOPICS.filter((t) => (byTopic[t.id]?.correct ?? 0) < (byTopic[t.id]?.total ?? 1));

  const attemptedCount = practiceProgress.attemptedIds?.length || 0;
  const firstTryAccuracy =
    attemptedCount > 0 ? Math.round(((practiceProgress.firstAttemptCorrect?.length || 0) / attemptedCount) * 100) : null;

  const visibleRows = filter === 'mistakes' ? details.filter((d) => !d.isCorrect) : details;

  return (
    <section className="panel-card" aria-label="Assessment Score Report">
      <div className="page-toolbar" style={{ marginBottom: 12 }}>
        <div>
          <span className="exam-tag is-slate" style={{ marginBottom: 6 }}>
            {parentView ? 'Parent & Teacher Summary Report' : 'Student Score Report'}
          </span>
          <h1 className="screen-title" style={{ margin: 0 }}>Assessment Results</h1>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className={`btn btn-sm ${parentView ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setParentView((v) => !v)}
            aria-pressed={parentView}
          >
            <Icon name="user" size={16} />
            <span>{parentView ? 'Student View' : 'Parent / Teacher View'}</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onOpenRevision}>
            <Icon name="bookmark" size={16} />
            <span>Word Book &amp; Review</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
            <Icon name="retry" size={16} />
            <span>Retake Assessment</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onClaimBadge}>
            <Icon name="badge" size={16} />
            <span>{badgeReady ? 'View Certificate' : 'Progress Summary'}</span>
          </button>
        </div>
      </div>

      <div className="score-hero">
        <div className="score-ring">
          <span style={{ fontSize: 34, lineHeight: 1 }}>{correct}</span>
          <span style={{ fontSize: 13, opacity: 0.9 }}>of {total}</span>
        </div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <span className="v2-score-title" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 26, color: '#fffdf7' }}>
              {percentage}% Score
            </span>
            <span className="exam-tag" style={{ background: '#fffdf7', color: bandColor, border: `2px solid ${bandColor}` }}>
              {gradeBand}
            </span>
          </div>
          <p style={{ margin: 0, color: '#ede8ff', fontSize: 15.5 }}>
            {correct} correct · {wrong} to review · Bonus writing checklist: {writingChecklist.length}/{WRITING_PERFORMANCE_TASK.checklist.length} ticked.
          </p>
        </div>
      </div>

      {/* Strengths & Focus Summary */}
      <div className="v01-two-col" style={{ marginBottom: 18 }}>
        <div className="v01-compare is-good">
          <strong>✓ Strengths ({strongTopics.length} topics accurate)</strong>
          <p style={{ marginTop: 6, fontSize: 14 }}>
            {strongTopics.length > 0
              ? strongTopics.map((t) => `${t.code} ${t.title}`).join(', ')
              : 'Complete more lessons and practice sets to build strong topics.'}
          </p>
        </div>
        <div className="v01-compare is-bad">
          <strong>↻ Needs Revision ({weakTopics.length} topic{weakTopics.length === 1 ? '' : 's'})</strong>
          <p style={{ marginTop: 6, fontSize: 14 }}>
            {weakTopics.length > 0
              ? weakTopics.map((t) => `${t.code} ${t.title}`).join(', ')
              : 'Zero topics missed in this check — keep revisiting words in My Word Book!'}
          </p>
        </div>
      </div>

      {/* Parent & Teacher Combined View */}
      {parentView ? (
        <div className="v01-phase-stack" style={{ marginBottom: 20 }}>
          <div className="v01-progress-triad">
            <div className="v01-triad-item">
              <small>Lessons Completed</small>
              <strong>{completedLessons.length} / {CORE_TOPICS.length}</strong>
            </div>
            <div className="v01-triad-item">
              <small>Practice Solved / First-Try</small>
              <strong>{solvedPracticeIds.length} solved {firstTryAccuracy !== null ? `(${firstTryAccuracy}% 1st-try)` : ''}</strong>
            </div>
            <div className="v01-triad-item">
              <small>Module Assessment</small>
              <strong>{correct} / {total} ({percentage}%)</strong>
            </div>
          </div>

          <div className="v01-table-wrap">
            <table className="v01-table v01-responsive-table">
              <thead>
                <tr>
                  <th>Lesson</th>
                  <th>6-Phase Status</th>
                  <th>Lesson Phase 6 Check</th>
                  <th>Module Exam Item</th>
                </tr>
              </thead>
              <tbody>
                {ALL_LESSONS.map((l) => {
                  const saved = lessonStates[l.id] || {};
                  const done = completedLessons.includes(l.id);
                  let phase6Score = null;
                  if (saved.assessSubmitted) {
                    phase6Score = l.assess.filter((q) => {
                      const raw = saved.assessAnswers?.[q.id];
                      return q.inputType === 'text'
                        ? (q.acceptedAnswers || []).some((a) => String(a).toLowerCase() === String(raw || '').trim().replace(/[\u2018\u2019]/g, "'").toLowerCase())
                        : raw === q.answer;
                    }).length;
                  }
                  const perf = phase6Score !== null ? evaluateLessonPerformance(phase6Score, l.assess.length, 0) : null;
                  const examStat = byTopic[l.id] || { correct: 0, total: 1 };
                  return (
                    <tr key={l.id}>
                      <td data-label="Lesson"><strong>{l.code} · {l.title}</strong></td>
                      <td data-label="6-Phase Status">{done ? 'Completed' : saved.phaseIdx ? `Phase ${saved.phaseIdx + 1}/6` : 'Not started'}</td>
                      <td data-label="Lesson Phase 6 Check">{perf ? `${phase6Score}/6 (${perf.band})` : 'Not taken'}</td>
                      <td data-label="Module Exam Item">{examStat.correct}/{examStat.total}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Saved Writing Draft Preview for Child, Parent & Teacher */}
      <div className="v01-q-card" style={{ marginBottom: 18 }}>
        <div className="v01-q-head">
          <span className="v01-kicker">Bonus Writing Task Snapshot</span>
          <Badge tone={writingDraft.trim() ? 'success' : 'neutral'}>
            Checklist {writingChecklist.length}/{WRITING_PERFORMANCE_TASK.checklist.length}
          </Badge>
        </div>
        {writingDraft.trim() ? (
          <p className="v01-body" style={{ whiteSpace: 'pre-wrap', background: '#ffffff', padding: 12, borderRadius: 10, border: '1px solid var(--color-border)' }}>
            {writingDraft}
          </p>
        ) : (
          <p className="v01-body" style={{ color: 'var(--color-muted)' }}>
            No writing draft typed yet — open Part 2 in the Assessment tab anytime to practise paragraph writing using the market scene word bank.
          </p>
        )}
      </div>

      <h2 className="section-heading" style={{ marginBottom: 4 }}>Topic Score Snapshot</h2>
      <p className="small-label" style={{ marginBottom: 12 }}>
        Based on 1 assessment question per topic — click any missed topic to review its full 6-phase lesson or practice set.
      </p>
      <div className="report-bar-list">
        {CORE_TOPICS.map((t, idx) => {
          const stat = byTopic[t.id] || { correct: 0, total: 0 };
          const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
          const fill = pct === 100 ? '#0f766e' : pct >= 50 ? '#5b49db' : '#b45309';
          return (
            <div key={t.id} className="report-bar-row">
              <div className="report-bar-label">{t.code} · {t.title}</div>
              <div className="report-bar-track">
                <div className="report-bar-fill" style={{ width: `${pct}%`, background: fill }} />
              </div>
              <div className="report-bar-score" style={{ color: fill }}>
                {stat.correct}/{stat.total}
              </div>
              {pct < 100 && onOpenLesson ? (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenLesson(idx)}>
                  Review {t.code}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="page-toolbar" style={{ marginBottom: 12 }}>
        <h2 className="section-heading" style={{ margin: 0 }}>Question Review</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('all')}>
            All ({total})
          </button>
          <button type="button" className={`btn btn-sm ${filter === 'mistakes' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('mistakes')}>
            Mistakes ({wrong})
          </button>
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <div className="exam-callout is-correct">
          <Icon name="check" size={20} />
          <div>
            <div className="exam-callout-title">Perfect Score!</div>
            <div>Zero mistakes — you answered every assessment question accurately.</div>
          </div>
        </div>
      ) : (
        <div className="review-list">
          {visibleRows.map((row) => {
            const qNum = details.findIndex((d) => d.id === row.id) + 1;
            const topicIdx = CORE_TOPICS.findIndex((t) => t.id === row.topicId);
            return (
              <article key={row.id} className={`review-item ${row.isCorrect ? 'is-correct' : 'is-retry'}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                  <span className="small-label">Question {qNum} · {CORE_TOPICS[topicIdx]?.code}</span>
                  <span className={`feedback-title ${row.isCorrect ? 'is-correct' : 'is-retry'}`} style={{ marginBottom: 0 }}>
                    <Icon name={row.isCorrect ? 'check' : 'retry'} size={13} />
                    <span>{row.isCorrect ? 'Correct' : 'Incorrect'}</span>
                  </span>
                </div>
                <p style={{ fontWeight: 700, marginBottom: 4 }}>{row.question}</p>
                <p style={{ fontSize: 14.5, marginBottom: 6 }}>
                  Your answer: <strong>{row.userAnswer ?? 'Blank'}</strong>
                  {!row.isCorrect ? <> · Correct answer: <strong>{row.correctAnswer}</strong></> : null}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <p style={{ fontSize: 14.5, color: 'var(--text-muted)', margin: 0, flex: 1 }}>{row.explanation}</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {!row.isCorrect && onOpenLesson && topicIdx !== -1 ? (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenLesson(topicIdx)}>
                        Open {CORE_TOPICS[topicIdx].code}
                      </button>
                    ) : null}
                    <AudioButton audioId={`${row.id}-e`} text={row.explanation} soundEnabled={soundEnabled} compact label="Listen to explanation" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={onReviewLessons}>
          All 12 Lessons
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={onOpenPractice}>
          Open Practice Sets →
        </button>
      </div>
    </section>
  );
}
