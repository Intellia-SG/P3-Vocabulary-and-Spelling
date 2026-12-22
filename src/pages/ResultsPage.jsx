import { useState } from 'react';
import { CORE_TOPICS } from '../data/moduleMeta';
import { WRITING_PERFORMANCE_TASK } from '../data/assessmentData';
import { Icon } from '../components/Icons';
import { AudioButton } from '../components/AudioButton';

export function ResultsPage({ soundEnabled, result, writingChecklist = [], onRetry, onReviewLessons, onClaimBadge }) {
  const [filter, setFilter] = useState('all');
  const { total, correct, wrong, percentage, byTopic, details } = result;

  const gradeBand =
    percentage >= 85 ? 'Distinction' : percentage >= 70 ? 'Merit' : percentage >= 50 ? 'Developing' : 'Keep Practising';
  const bandColor = percentage >= 70 ? '#15803d' : percentage >= 50 ? '#1d4ed8' : '#b45309';

  const visibleRows = filter === 'mistakes' ? details.filter((d) => !d.isCorrect) : details;

  return (
    <section className="panel-card" aria-label="Exam Score Report">
      <div className="page-toolbar" style={{ marginBottom: 12 }}>
        <div>
          <span className="exam-tag is-slate" style={{ marginBottom: 6 }}>Official Score Report</span>
          <h1 className="screen-title" style={{ margin: 0 }}>Exam Results</h1>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onReviewLessons}>
            <Icon name="book" size={16} />
            <span>Review Lessons</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
            <Icon name="retry" size={16} />
            <span>Retake Exam</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onClaimBadge}>
            <Icon name="badge" size={16} />
            <span>Claim Badge</span>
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
            <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: 22, color: 'var(--text)' }}>
              {percentage}% Score
            </span>
            <span className="exam-tag" style={{ background: '#ffffff', color: bandColor, border: `1.5px solid ${bandColor}` }}>
              {gradeBand}
            </span>
          </div>
          <p style={{ margin: 0, color: 'var(--text-body)', fontSize: 15.5 }}>
            {correct} correct · {wrong} to review · Bonus writing checklist: {writingChecklist.length}/{WRITING_PERFORMANCE_TASK.checklist.length} ticked.
          </p>
        </div>
      </div>

      <h2 className="section-heading" style={{ marginBottom: 12 }}>Mastery by Topic</h2>
      <div className="report-bar-list">
        {CORE_TOPICS.map((t) => {
          const stat = byTopic[t.id] || { correct: 0, total: 0 };
          const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
          const fill = pct === 100 ? '#15803d' : pct >= 50 ? '#6d28d9' : '#b45309';
          return (
            <div key={t.id} className="report-bar-row">
              <div className="report-bar-label">{t.code} · {t.title}</div>
              <div className="report-bar-track">
                <div className="report-bar-fill" style={{ width: `${pct}%`, background: fill }} />
              </div>
              <div className="report-bar-score" style={{ color: fill }}>
                {stat.correct}/{stat.total}
              </div>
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
            <div>Zero mistakes — you answered every closed question accurately.</div>
          </div>
        </div>
      ) : (
        <div className="review-list">
          {visibleRows.map((row) => {
            const qNum = details.findIndex((d) => d.id === row.id) + 1;
            return (
              <article key={row.id} className={`review-item ${row.isCorrect ? 'is-correct' : 'is-retry'}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                  <span className="small-label">Question {qNum}</span>
                  <span className={`feedback-title ${row.isCorrect ? 'is-correct' : 'is-retry'}`} style={{ marginBottom: 0 }}>
                    <Icon name={row.isCorrect ? 'check' : 'retry'} size={13} />
                    <span>{row.isCorrect ? 'Correct' : 'Incorrect'}</span>
                  </span>
                </div>
                <p style={{ fontWeight: 700, marginBottom: 4 }}>{row.question}</p>
                <p style={{ fontSize: 14.5, marginBottom: 4 }}>
                  Your answer: <strong>{row.userAnswer ?? 'Blank'}</strong>
                  {!row.isCorrect ? <> · Correct answer: <strong>{row.correctAnswer}</strong></> : null}
                </p>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <p style={{ fontSize: 14.5, color: 'var(--text-muted)', margin: 0 }}>{row.explanation}</p>
                  <AudioButton audioId={`${row.id}-e`} text={row.explanation} soundEnabled={soundEnabled} compact label="Listen to explanation" />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
