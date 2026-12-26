import { useMemo, useState } from 'react';
import {
  ALL_LESSONS,
  evaluateLessonPerformance,
  evaluateLessonRetention,
  getAllWordBankEntries,
} from '../data/curriculumLessons';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/Icons';
import { playSound, speakText, stopNarration } from '../utils/sound';

const STRAND_BY_CODE = {
  'V-01': 'violet', 'V-02': 'violet',
  'V-03': 'teal', 'V-04': 'teal', 'V-05': 'teal', 'V-06': 'teal',
  'V-07': 'coral', 'V-08': 'coral', 'V-09': 'coral',
  'V-10': 'amber', 'V-11': 'amber', 'V-12': 'amber',
};

function normalise(val) {
  return String(val || '')
    .replace(/[\u2018\u2019]/g, "'")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function getMasteryModelState(lesson, saved, mistakeQueue) {
  const unresolvedCount = mistakeQueue.filter((m) => m.topicId === lesson.id && !m.resolved).length;
  const assessDone = Boolean(saved?.assessSubmitted);
  const completedAt = saved?.completedAt || null;
  const retainedAt = saved?.retainedAt || null;

  let assessScore = 0;
  if (assessDone) {
    assessScore = lesson.assess.filter((q) => {
      const raw = saved?.assessAnswers?.[q.id];
      if (q.inputType === 'text') {
        return (q.acceptedAnswers || []).some((a) => normalise(a) === normalise(raw));
      }
      return raw === q.answer;
    }).length;
  }

  const retention = evaluateLessonRetention(completedAt, retainedAt);
  if (retention.status === 'Retained' && unresolvedCount === 0) {
    return { status: 'Retained', tone: 'success', reason: 'Confirmed on a later day (2+ days after completion) with zero open mistakes.' };
  }
  if (!completedAt && !saved?.phaseIdx && !saved?.checkpointPick) {
    return { status: 'New', tone: 'neutral', reason: 'Lesson not started yet.' };
  }
  if (!completedAt || !assessDone) {
    return { status: 'Learning', tone: 'brand', reason: 'In progress — finish all 6 phases including Show What You Know.' };
  }
  if (assessScore <= 3 || unresolvedCount >= 2) {
    return { status: 'Needs Revision', tone: 'accent', reason: `Assessment score ${assessScore}/6 or unresolved mistakes (${unresolvedCount}).` };
  }
  return { status: 'Confident', tone: 'brand', reason: `Strong today (${assessScore}/6); schedule 2-day retention check before calling retained.` };
}

export function RevisionPage({
  soundEnabled = true,
  completedLessons = [],
  lessonStates = {},
  wordBookBookmarks = [],
  wordBookPractised = [],
  mistakeQueue = [],
  onToggleBookmark,
  onMarkWordPractised,
  onResolveMistake,
  onRecordMistake,
  onSaveLessonState,
  onOpenLesson,
}) {
  const [activeTab, setActiveTab] = useState('wordbook');
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('all');
  const [practisingWordId, setPractisingWordId] = useState(null);
  const [practiceWordInput, setPracticeWordInput] = useState('');
  const [practiceWordFeedback, setPracticeWordFeedback] = useState(null);

  // Mistake review interactive state
  const [mistakeInputs, setMistakeInputs] = useState({});
  const [mistakeResults, setMistakeResults] = useState({});
  const [showResolvedMistakes, setShowResolvedMistakes] = useState(false);

  // Interactive Retention Review runner state
  const [retentionLessonId, setRetentionLessonId] = useState(null);
  const [retentionAnswers, setRetentionAnswers] = useState({});
  const [retentionSubmitted, setRetentionSubmitted] = useState(false);

  const allWords = useMemo(() => getAllWordBankEntries(), []);
  const mistakeTopics = useMemo(
    () => new Set(mistakeQueue.filter((m) => !m.resolved).map((m) => m.topicId)),
    [mistakeQueue]
  );

  const filteredWords = useMemo(() => {
    const q = normalise(search);
    return allWords.filter((entry) => {
      if (topicFilter !== 'ALL' && entry.topicId !== topicFilter) return false;
      const isBookmarked = wordBookBookmarks.includes(entry.id);
      const isPractised = wordBookPractised.includes(entry.id);
      const needsRev = mistakeTopics.has(entry.topicId);
      if (statusFilter === 'bookmarked' && !isBookmarked) return false;
      if (statusFilter === 'practised' && !isPractised) return false;
      if (statusFilter === 'revision' && !needsRev) return false;
      if (q) {
        const hay = `${entry.word} ${entry.meaning} ${entry.related} ${entry.sentence} ${entry.lessonTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allWords, topicFilter, statusFilter, search, wordBookBookmarks, wordBookPractised, mistakeTopics]);

  const openMistakes = useMemo(() => mistakeQueue.filter((m) => !m.resolved), [mistakeQueue]);
  const resolvedMistakes = useMemo(() => mistakeQueue.filter((m) => m.resolved), [mistakeQueue]);
  const visibleMistakes = showResolvedMistakes ? mistakeQueue : openMistakes;

  const activeRetentionLesson = useMemo(
    () => ALL_LESSONS.find((l) => l.id === retentionLessonId) || null,
    [retentionLessonId]
  );

  const retentionQuestions = useMemo(() => {
    if (!activeRetentionLesson) return [];
    // Pick 3 representative check items (1 MC unseen assess, 1 flip/guided, 1 typed spelling)
    const items = [];
    if (activeRetentionLesson.assess[0]) {
      items.push({ ...activeRetentionLesson.assess[0], rId: `${activeRetentionLesson.id}-ret-1` });
    }
    if (activeRetentionLesson.assess[2]) {
      items.push({ ...activeRetentionLesson.assess[2], rId: `${activeRetentionLesson.id}-ret-2` });
    }
    const lastAssess = activeRetentionLesson.assess[activeRetentionLesson.assess.length - 1];
    if (lastAssess) {
      items.push({ ...lastAssess, rId: `${activeRetentionLesson.id}-ret-3` });
    }
    return items;
  }, [activeRetentionLesson]);

  const handleCheckWordRecall = (entry) => {
    const firstPart = entry.word.split(' / ')[0].replace(/\(.*\)/, '').trim();
    const ok = normalise(practiceWordInput) === normalise(firstPart) || normalise(practiceWordInput) === normalise(entry.word);
    if (ok) {
      playSound('correct', soundEnabled);
      setPracticeWordFeedback({ ok: true, text: `Spot on! Exact spelling: "${firstPart}".` });
      onMarkWordPractised?.(entry.id);
    } else {
      playSound('retry', soundEnabled);
      setPracticeWordFeedback({
        ok: false,
        text: `Check clue: ${entry.meaning} (${entry.related}). Listen again and try spelling "${firstPart}".`,
      });
    }
  };

  const handleSubmitRetention = () => {
    if (!activeRetentionLesson) return;
    stopNarration();
    const correctCount = retentionQuestions.filter((q) => {
      const raw = retentionAnswers[q.rId] || '';
      return q.inputType === 'text'
        ? (q.acceptedAnswers || []).some((a) => normalise(a) === normalise(raw))
        : raw === q.answer;
    }).length;

    const saved = lessonStates[activeRetentionLesson.id] || {};
    const statusInfo = evaluateLessonRetention(saved.completedAt, saved.retainedAt);

    // Record any missed retention answers to Mistake Queue
    retentionQuestions.forEach((q) => {
      const raw = retentionAnswers[q.rId] || '';
      const ok = q.inputType === 'text'
        ? (q.acceptedAnswers || []).some((a) => normalise(a) === normalise(raw))
        : raw === q.answer;
      if (!ok) {
        onRecordMistake?.({
          id: `${activeRetentionLesson.id}-ret-${q.id}`,
          topicId: activeRetentionLesson.id,
          lessonCode: activeRetentionLesson.code,
          lessonTitle: activeRetentionLesson.title,
          source: `${activeRetentionLesson.code} Retention Check`,
          prompt: q.prompt,
          wrongAnswer: raw,
          correctAnswer: q.inputType === 'text' ? q.acceptedAnswers[0] : q.answer,
          options: q.options || null,
          inputType: q.inputType || 'mcq',
          hint: q.hint || q.kind,
          explanation: q.correctFeedback,
        });
      }
    });

    if (statusInfo.canCheckNow && correctCount >= 2) {
      onSaveLessonState?.(activeRetentionLesson.id, {
        ...saved,
        retainedAt: new Date().toISOString(),
      });
      playSound('celebrate', soundEnabled);
    } else {
      playSound(correctCount >= 2 ? 'correct' : 'retry', soundEnabled);
    }
    setRetentionSubmitted(true);
  };

  return (
    <section className="ds-revision-hub" aria-label="Word Book, Mistake Review & Retention">
      <div className="v2-page-hero is-violet">
        <div style={{ flex: '1 1 360px' }}>
          <Badge tone="brand">Vocabulary Memory &amp; Revision</Badge>
          <h1 className="ds-page-title">My Word Book &amp; Smart Revision</h1>
          <p className="ds-page-subtitle">
            Save words from all 12 lessons, fix past mistakes by rule, and complete scheduled later-day retention checks.
          </p>
        </div>
        <div className="ds-banner-actions">
          <span className="ds-badge">{wordBookBookmarks.length} Saved Words</span>
          <span className="ds-badge">{openMistakes.length} Open Mistakes</span>
        </div>
      </div>

      <div className="ds-tabs-row" role="tablist" aria-label="Revision sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'wordbook'}
          className={`ds-btn ds-btn-sm ${activeTab === 'wordbook' ? 'ds-btn-primary' : 'ds-btn-outline'}`}
          onClick={() => { stopNarration(); playSound('tap', soundEnabled); setActiveTab('wordbook'); }}
        >
          <Icon name="bookmark" size={16} />
          <span>My Word Book ({allWords.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'mistakes'}
          className={`ds-btn ds-btn-sm ${activeTab === 'mistakes' ? 'ds-btn-primary' : 'ds-btn-outline'}`}
          onClick={() => { stopNarration(); playSound('tap', soundEnabled); setActiveTab('mistakes'); }}
        >
          <Icon name="retry" size={16} />
          <span>Review Mistakes ({openMistakes.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'retention'}
          className={`ds-btn ds-btn-sm ${activeTab === 'retention' ? 'ds-btn-primary' : 'ds-btn-outline'}`}
          onClick={() => { stopNarration(); playSound('tap', soundEnabled); setActiveTab('retention'); }}
        >
          <Icon name="clock" size={16} />
          <span>Retention &amp; Mastery</span>
        </button>
      </div>

      {/* === TAB 1: MY WORD BOOK === */}
      {activeTab === 'wordbook' ? (
        <div className="v01-phase-stack">
          <Card padding="md">
            <div className="ds-wb-controls">
              <div className="ds-search-wrap">
                <input
                  type="search"
                  className="v01-text-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search words, meanings, or examples…"
                  aria-label="Search Word Book"
                />
              </div>
              <select
                className="ds-select"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                aria-label="Filter by lesson topic"
              >
                <option value="ALL">All 12 Lessons</option>
                {ALL_LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>{l.code} · {l.title}</option>
                ))}
              </select>
              <select
                className="ds-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by word status"
              >
                <option value="all">All Statuses</option>
                <option value="bookmarked">Saved / Bookmarked ({wordBookBookmarks.length})</option>
                <option value="practised">Practised Words ({wordBookPractised.length})</option>
                <option value="revision">Topics Needing Revision</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, flexWrap: 'wrap', gap: 8 }}>
              <span className="ds-muted-meta">Showing {filteredWords.length} of {allWords.length} curated words</span>
              {(search || topicFilter !== 'ALL' || statusFilter !== 'all') ? (
                <button
                  type="button"
                  className="ds-btn ds-btn-outline ds-btn-sm"
                  onClick={() => { setSearch(''); setTopicFilter('ALL'); setStatusFilter('all'); }}
                >
                  Clear Filters
                </button>
              ) : null}
            </div>
          </Card>

          {filteredWords.length === 0 ? (
            <EmptyState
              icon="bookmark"
              title="No matching words found"
              description="Try clearing your search box or switching the status filter to see all 120 curated Primary 3 words."
              action={
                <Button variant="outline" size="sm" onClick={() => { setSearch(''); setTopicFilter('ALL'); setStatusFilter('all'); }}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <div className="ds-wb-grid">
              {filteredWords.map((entry) => {
                const isSaved = wordBookBookmarks.includes(entry.id);
                const isPractised = wordBookPractised.includes(entry.id);
                const needsRev = mistakeTopics.has(entry.topicId);
                const isPractising = practisingWordId === entry.id;
                const maskedSentence = entry.sentence.replace(
                  new RegExp(`\\b${entry.word.split(' / ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
                  '___'
                );

                return (
                  <Card key={entry.id} padding="md" className={`ds-wb-card is-strand-${STRAND_BY_CODE[entry.lessonCode] || 'violet'}`}>
                    <div className="ds-card-eyebrow-row">
                      <Badge tone="brand">{entry.lessonCode}</Badge>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {needsRev ? <Badge tone="accent">Revise Topic</Badge> : null}
                        {isPractised ? <Badge tone="success">Practised</Badge> : null}
                      </div>
                    </div>

                    <div className="ds-wb-head">
                      <h2 className="ds-wb-word">{entry.word}</h2>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!soundEnabled}
                          onClick={() => speakText(`${entry.word}. ${entry.sentence}`, soundEnabled, entry.id)}
                          aria-label={`Hear ${entry.word}`}
                        >
                          <Icon name="sound-on" size={14} />
                          <span>Hear</span>
                        </Button>
                        <Button
                          variant={isSaved ? 'accent' : 'outline'}
                          size="sm"
                          onClick={() => { playSound('tap', soundEnabled); onToggleBookmark?.(entry.id); }}
                          aria-pressed={isSaved}
                        >
                          <Icon name="bookmark" size={14} />
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </Button>
                      </div>
                    </div>

                    <p className="ds-wb-meaning"><strong>Meaning:</strong> {entry.meaning}</p>
                    <p className="ds-wb-related"><strong>Rule / Related:</strong> {entry.related}</p>
                    <p className="ds-wb-example">“{entry.sentence}”</p>

                    {!isPractising ? (
                      <div className="ds-card-footer">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setPractisingWordId(entry.id);
                            setPracticeWordInput('');
                            setPracticeWordFeedback(null);
                          }}
                        >
                          <span>Practise This Word</span>
                        </Button>
                        <Button variant="soft" size="sm" onClick={() => onOpenLesson?.(entry.lessonNumber - 1)}>
                          <span>Open {entry.lessonCode}</span>
                        </Button>
                      </div>
                    ) : (
                      <div className="v01-q-card" style={{ marginTop: 10 }}>
                        <span className="v01-kicker">Quick Spelling Recall</span>
                        <p className="v01-body" style={{ fontWeight: 700 }}>{maskedSentence}</p>
                        <div className="v01-input-row">
                          <input
                            type="text"
                            className="v01-text-input"
                            value={practiceWordInput}
                            onChange={(e) => {
                              setPracticeWordInput(e.target.value);
                              setPracticeWordFeedback(null);
                            }}
                            placeholder="Type word…"
                            aria-label={`Spell ${entry.word}`}
                          />
                          <Button variant="primary" size="sm" disabled={!practiceWordInput.trim()} onClick={() => handleCheckWordRecall(entry)}>
                            Check
                          </Button>
                        </div>
                        {practiceWordFeedback ? (
                          <div className={`v01-feedback ${practiceWordFeedback.ok ? 'is-right' : 'is-wrong'}`}>
                            {practiceWordFeedback.text}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* === TAB 2: REVIEW MISTAKES === */}
      {activeTab === 'mistakes' ? (
        <div className="v01-phase-stack">
          <Card padding="md">
            <div className="ds-card-eyebrow-row">
              <div>
                <h2 className="ds-card-title" style={{ margin: 0 }}>Smart Mistake Review Queue</h2>
                <p className="ds-card-desc" style={{ marginTop: 4 }}>
                  Every wrong answer from lesson checkpoints, guided items, practice sets, and assessments is saved here for targeted retry.
                </p>
              </div>
              {resolvedMistakes.length > 0 ? (
                <Button variant="outline" size="sm" onClick={() => setShowResolvedMistakes((v) => !v)}>
                  {showResolvedMistakes ? `Show Open Only (${openMistakes.length})` : `Show All (${mistakeQueue.length})`}
                </Button>
              ) : null}
            </div>
          </Card>

          {visibleMistakes.length === 0 ? (
            <EmptyState
              icon="check-circle"
              title="No open mistakes to review"
              description="Whenever you miss a question in a lesson, practice set, or exam, it will appear right here with its clue so you can master it."
              action={
                <Button variant="primary" size="sm" onClick={() => onOpenLesson?.(0)}>
                  Go to Lessons
                </Button>
              }
            />
          ) : (
            <div className="v01-q-stack">
              {visibleMistakes.map((m) => {
                const res = mistakeResults[m.id];
                const val = mistakeInputs[m.id] || '';
                const lessonNum = ALL_LESSONS.find((l) => l.id === m.topicId)?.number || 1;
                return (
                  <Card key={m.id} padding="md">
                    <div className="ds-card-eyebrow-row">
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Badge tone={m.resolved ? 'success' : 'accent'}>
                          {m.resolved ? 'Revised ✓' : `${m.source} · Missed ${m.attempts || 1}×`}
                        </Badge>
                        <span className="ds-muted-meta">{m.lessonTitle}</span>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => onOpenLesson?.(lessonNum - 1)}>
                        Revisit {m.lessonCode}
                      </Button>
                    </div>

                    <p className="v01-q-prompt" style={{ marginTop: 10 }}>{m.prompt}</p>
                    <p className="ds-muted-meta" style={{ margin: '4px 0 10px' }}>
                      Previous answer: <strong>{m.wrongAnswer || '—'}</strong> · Hint: {m.hint}
                    </p>

                    {m.inputType === 'mcq' && Array.isArray(m.options) && m.options.length > 0 ? (
                      <div className={`v01-opt-row ${m.options.some((o) => o.length > 26) ? 'is-2' : 'is-4'}`}>
                        {m.options.map((opt) => {
                          const picked = val === opt;
                          const ok = opt === m.correctAnswer;
                          return (
                            <button
                              key={opt}
                              type="button"
                              className={`v01-opt-btn ${picked ? (ok ? 'is-right' : 'is-wrong') : ''}`}
                              onClick={() => {
                                setMistakeInputs((p) => ({ ...p, [m.id]: opt }));
                                setMistakeResults((p) => ({ ...p, [m.id]: ok ? 'ok' : 'retry' }));
                                playSound(ok ? 'correct' : 'retry', soundEnabled);
                                if (ok) onResolveMistake?.(m.id);
                              }}
                            >
                              {picked ? (ok ? '✓ ' : '↻ ') : ''}{opt}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="v01-input-row">
                        <input
                          type="text"
                          className="v01-text-input"
                          value={val}
                          onChange={(e) => {
                            setMistakeInputs((p) => ({ ...p, [m.id]: e.target.value }));
                            setMistakeResults((p) => ({ ...p, [m.id]: null }));
                          }}
                          placeholder="Type the accurate correction…"
                          aria-label={`Fix mistake for ${m.prompt}`}
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={!val.trim()}
                          onClick={() => {
                            const list = m.acceptedAnswers || [m.correctAnswer];
                            const ok = list.some((a) => normalise(a) === normalise(val));
                            setMistakeResults((p) => ({ ...p, [m.id]: ok ? 'ok' : 'retry' }));
                            playSound(ok ? 'correct' : 'retry', soundEnabled);
                            if (ok) onResolveMistake?.(m.id);
                          }}
                        >
                          Verify Fix
                        </Button>
                      </div>
                    )}

                    {res === 'ok' ? (
                      <div className="v01-feedback is-right" style={{ marginTop: 10 }}>
                        ✓ Fixed cleanly! {m.explanation}
                      </div>
                    ) : res === 'retry' ? (
                      <div className="v01-feedback is-wrong" style={{ marginTop: 10 }}>
                        Not quite yet. Clue: {m.explanation}
                      </div>
                    ) : null}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* === TAB 3: RETENTION & TRANSPARENT MASTERY MODEL === */}
      {activeTab === 'retention' ? (
        <div className="v01-phase-stack">
          <Card padding="md">
            <Badge tone="brand">Honest Vocabulary Progress Architecture</Badge>
            <h2 className="ds-card-title" style={{ marginTop: 8 }}>How Mastery States Are Assigned</h2>
            <p className="ds-card-desc">
              Completion alone never marks a skill as permanently mastered. Mastery follows transparent, rule-based checkpoints:
            </p>
            <div className="ds-mastery-legend">
              <div className="ds-mastery-pill"><strong>New:</strong> Lesson not yet started.</div>
              <div className="ds-mastery-pill"><strong>Learning:</strong> Working through Phases 1–6.</div>
              <div className="ds-mastery-pill"><strong>Needs Revision:</strong> Phase 6 score ≤ 3/6 or ≥ 2 open mistakes.</div>
              <div className="ds-mastery-pill"><strong>Confident:</strong> Strong Phase 6 today (4–6/6); awaiting 2-day retention check.</div>
              <div className="ds-mastery-pill"><strong>Retained:</strong> Passed fresh Retention Check 2+ days later with zero open mistakes.</div>
            </div>
          </Card>

          {activeRetentionLesson ? (
            <Card padding="md" className="v01-game-card">
              <div className="v01-story-top">
                <div>
                  <Badge tone="accent">
                    {evaluateLessonRetention(lessonStates[activeRetentionLesson.id]?.completedAt, lessonStates[activeRetentionLesson.id]?.retainedAt).canCheckNow
                      ? 'Scheduled 2-Day Retention Check'
                      : 'Day-0 Recall Refresh (Does Not Unlock Retained Yet)'}
                  </Badge>
                  <h2 className="v01-h2" style={{ marginTop: 8 }}>
                    {activeRetentionLesson.code} · {activeRetentionLesson.title}
                  </h2>
                </div>
                <Button variant="outline" size="sm" onClick={() => setRetentionLessonId(null)}>
                  Close Check
                </Button>
              </div>

              <div className="v01-q-stack">
                {retentionQuestions.map((q, qIdx) => {
                  const raw = retentionAnswers[q.rId] || '';
                  const ok = q.inputType === 'text'
                    ? (q.acceptedAnswers || []).some((a) => normalise(a) === normalise(raw))
                    : raw === q.answer;
                  return (
                    <div key={q.rId} className="v01-q-card">
                      <span className="v01-kicker">Check {qIdx + 1} · {q.kind}</span>
                      {q.passage ? <p className="v01-body" style={{ fontStyle: 'italic' }}>{q.passage}</p> : null}
                      <p className="v01-q-prompt">{q.prompt}</p>
                      {q.inputType === 'text' ? (
                        <input
                          type="text"
                          className="v01-text-input"
                          disabled={retentionSubmitted}
                          value={raw}
                          onChange={(e) => setRetentionAnswers((p) => ({ ...p, [q.rId]: e.target.value }))}
                          placeholder="Type your answer…"
                        />
                      ) : (
                        <div className={`v01-opt-row ${(q.options || []).some((o) => o.length > 24) ? 'is-2' : 'is-4'}`}>
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              disabled={retentionSubmitted}
                              className={`v01-opt-btn ${
                                retentionSubmitted
                                  ? opt === q.answer
                                    ? 'is-right'
                                    : raw === opt
                                    ? 'is-wrong'
                                    : ''
                                  : raw === opt
                                  ? 'is-picked'
                                  : ''
                              }`}
                              onClick={() => {
                                playSound('tap', soundEnabled);
                                setRetentionAnswers((p) => ({ ...p, [q.rId]: opt }));
                              }}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                      {retentionSubmitted ? (
                        <div className={`v01-feedback ${ok ? 'is-right' : 'is-wrong'}`}>
                          {ok ? q.correctFeedback : `${q.correctFeedback}`}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {!retentionSubmitted ? (
                <div className="v01-submit-bar">
                  <Button
                    variant="primary"
                    disabled={retentionQuestions.some((q) => !String(retentionAnswers[q.rId] || '').trim())}
                    onClick={handleSubmitRetention}
                  >
                    Submit Recall Check
                  </Button>
                </div>
              ) : (
                <div className="v01-feedback is-right" style={{ marginTop: 14 }}>
                  {evaluateLessonRetention(lessonStates[activeRetentionLesson.id]?.completedAt, lessonStates[activeRetentionLesson.id]?.retainedAt).note}
                </div>
              )}
            </Card>
          ) : null}

          <div className="ds-lessons-grid">
            {ALL_LESSONS.map((l) => {
              const saved = lessonStates[l.id] || {};
              const mastery = getMasteryModelState(l, saved, mistakeQueue);
              const retention = evaluateLessonRetention(saved.completedAt, saved.retainedAt);
              const isDone = completedLessons.includes(l.id);

              return (
                <Card key={l.id} padding="md">
                  <div className="ds-card-eyebrow-row">
                    <Badge tone={mastery.tone}>{mastery.status}</Badge>
                    <span className="ds-muted-meta">{l.code}</span>
                  </div>
                  <h3 className="ds-card-title" style={{ marginTop: 6 }}>{l.title}</h3>
                  <p className="ds-card-desc">{mastery.reason}</p>
                  <p className="ds-muted-meta" style={{ marginTop: 6 }}>
                    <strong>Retention:</strong> {retention.status}
                  </p>
                  <div className="ds-card-footer">
                    {isDone ? (
                      <Button
                        variant={retention.canCheckNow ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => {
                          setRetentionLessonId(l.id);
                          setRetentionAnswers({});
                          setRetentionSubmitted(false);
                        }}
                      >
                        {retention.canCheckNow ? 'Take 2-Day Retention Check' : 'Do Same-Day Recall Refresh'}
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => onOpenLesson?.(l.number - 1)}>
                        Complete {l.code} First
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
