import { useEffect, useMemo, useState } from 'react';
import { CORE_TOPICS, STAGES } from './data/moduleMeta';
import { ALL_LESSONS } from './data/curriculumLessons';
import { ASSESSMENT_ITEMS } from './data/assessmentData';
import { PRACTICE_WORLDS } from './data/practiceData';
import { AppShell } from './components/layout/AppShell';
import { ConfirmModal } from './components/ConfirmModal';
import { SettingsModal } from './components/SettingsModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WelcomePage } from './pages/WelcomePage';
import { DashboardPage } from './pages/DashboardPage';
import { LessonsPage } from './pages/LessonsPage';
import { RevisionPage } from './pages/RevisionPage';
import { PracticePage } from './pages/PracticePage';
import { ChallengePage } from './pages/ChallengePage';
import { QuizPage } from './pages/QuizPage';
import { ResultsPage } from './pages/ResultsPage';
import { FinishPage } from './pages/FinishPage';
import { buildShuffledOptionsMap, createEmptyAnswersMap, scoreAssessment } from './utils/quizLogic';
import {
  appendActivity,
  appendMistakeEntry,
  createEmptyChallengeProgress,
  createEmptyExamProgress,
  createEmptyPracticeProgress,
  loadProgress,
  markMistakeResolved,
  resetProgress,
  saveProgress,
} from './utils/storage';
import { playSound, stopNarration } from './utils/sound';
import { getLessonPhaseSummary } from './utils/lessonProgress';

function stageFromHash() {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace('#', '').trim().toLowerCase();
  const hit = STAGES.find((s) => s.hash === raw || s.id === raw);
  return hit ? hit.id : null;
}

export default function App() {
  const initial = useMemo(() => loadProgress(), []);
  const initialHash = useMemo(() => stageFromHash(), []);
  const hasInitialProgress =
    initial.completedLessons.length > 0 ||
    initial.solvedPracticeIds.length > 0 ||
    initial.bestScore !== null ||
    Object.keys(initial.examProgress.answers).length > 0 ||
    Object.keys(initial.lessonStates || {}).length > 0;

  const [stage, setStage] = useState(initialHash || 'welcome');
  const [hero, setHero] = useState(initial.hero || 'leo');
  const [maxStageIndex, setMaxStageIndex] = useState(initial.maxStageIndex || 0);
  const [soundEnabled, setSoundEnabled] = useState(initial.soundEnabled);
  const [sceneAutoPlay, setSceneAutoPlay] = useState(Boolean(initial.sceneAutoPlay));
  const [completedLessons, setCompletedLessons] = useState(initial.completedLessons);
  const [solvedPracticeIds, setSolvedPracticeIds] = useState(initial.solvedPracticeIds);
  const [bestScore, setBestScore] = useState(initial.bestScore);
  const [writingDraft, setWritingDraft] = useState(initial.writingDraft || '');
  const [writingChecklist, setWritingChecklist] = useState(initial.writingChecklist || []);
  const [recentActivity, setRecentActivity] = useState(initial.recentActivity || []);
  const [lastActiveDate, setLastActiveDate] = useState(initial.lastActiveDate || null);

  const [lessonStates, setLessonStates] = useState(initial.lessonStates || {});
  const [wordBookBookmarks, setWordBookBookmarks] = useState(initial.wordBookBookmarks || []);
  const [wordBookPractised, setWordBookPractised] = useState(initial.wordBookPractised || []);
  const [mistakeQueue, setMistakeQueue] = useState(initial.mistakeQueue || []);
  const [practiceProgress, setPracticeProgress] = useState(initial.practiceProgress || createEmptyPracticeProgress());
  const [challengeProgress, setChallengeProgress] = useState(initial.challengeProgress || createEmptyChallengeProgress());

  const [selectedLessonIdx, setSelectedLessonIdx] = useState(null);
  const [examStarted, setExamStarted] = useState(Boolean(initial.examProgress.started));
  const [quizIndex, setQuizIndex] = useState(initial.examProgress.quizIndex || 0);
  const [quizAnswers, setQuizAnswers] = useState(() => ({
    ...createEmptyAnswersMap(),
    ...initial.examProgress.answers,
  }));
  const [quizFlagged, setQuizFlagged] = useState(initial.examProgress.flagged || []);
  const [quizShuffled, setQuizShuffled] = useState(() => buildShuffledOptionsMap(ASSESSMENT_ITEMS));
  const [lastResult, setLastResult] = useState(initial.examProgress.lastResult || null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const totalPracticeCount = useMemo(
    () => PRACTICE_WORLDS.reduce((sum, w) => sum + w.questions.length, 0),
    []
  );

  // Sync URL hash and persist full v2 state
  useEffect(() => {
    const obj = STAGES.find((s) => s.id === stage);
    if (obj && typeof window !== 'undefined') {
      const target = `#${obj.hash}`;
      if (window.location.hash !== target) {
        window.history.replaceState(null, '', target);
      }
    }
    saveProgress({
      stage,
      hero,
      maxStageIndex,
      completedLessons,
      solvedPracticeIds,
      bestScore,
      soundEnabled,
      sceneAutoPlay,
      writingDraft,
      writingChecklist,
      examProgress: {
        started: examStarted || Object.keys(quizAnswers).length > 0,
        quizIndex,
        answers: quizAnswers,
        flagged: quizFlagged,
        lastResult,
      },
      recentActivity,
      lastActiveDate,
      v01Pilot: lessonStates['synonyms-antonyms'] || null,
      lessonStates,
      wordBookBookmarks,
      wordBookPractised,
      mistakeQueue,
      practiceProgress,
      challengeProgress,
    });
  }, [
    stage,
    hero,
    maxStageIndex,
    completedLessons,
    solvedPracticeIds,
    bestScore,
    soundEnabled,
    sceneAutoPlay,
    writingDraft,
    writingChecklist,
    examStarted,
    quizIndex,
    quizAnswers,
    quizFlagged,
    lastResult,
    recentActivity,
    lastActiveDate,
    lessonStates,
    wordBookBookmarks,
    wordBookPractised,
    mistakeQueue,
    practiceProgress,
    challengeProgress,
  ]);

  // Browser Back / Forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = stageFromHash();
      if (next) {
        stopNarration();
        setSelectedLessonIdx(null);
        setStage(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => () => stopNarration(), [stage]);

  const recordActivity = (label, type = 'progress') => {
    const today = new Date().toISOString().slice(0, 10);
    setLastActiveDate(today);
    setRecentActivity((prev) => appendActivity(prev, { label, type }));
  };

  const go = (targetId, options = {}) => {
    const idx = STAGES.findIndex((s) => s.id === targetId);
    if (idx === -1) return;
    stopNarration();
    playSound('tap', soundEnabled);
    if (targetId !== 'lessons' || !options.preserveLesson) {
      setSelectedLessonIdx(null);
    }
    const obj = STAGES[idx];
    if (typeof window !== 'undefined' && obj && window.location.hash !== `#${obj.hash}`) {
      window.history.pushState(null, '', `#${obj.hash}`);
    }
    setStage(targetId);
    setMaxStageIndex((prev) => Math.max(prev, idx));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLessonByIdx = (idx) => {
    stopNarration();
    playSound('tap', soundEnabled);
    setSelectedLessonIdx(idx);
    go('lessons', { preserveLesson: true });
  };

  const handleSaveLessonState = (lessonId, nextState) => {
    setLessonStates((prev) => ({ ...prev, [lessonId]: nextState }));
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) stopNarration();
      else playSound('tap', true);
      return next;
    });
  };

  const handleLessonComplete = (id) => {
    const isNew = !completedLessons.includes(id);
    if (isNew) {
      setCompletedLessons((prev) => (prev.includes(id) ? prev : [...prev, id]));
      const topic = CORE_TOPICS.find((t) => t.id === id);
      recordActivity(`Completed ${topic ? `${topic.code}: ${topic.title}` : id}`, 'lesson');
    }
  };

  const handlePracticeAttempt = (item, isCorrect, pickedOpt) => {
    const firstTime = !practiceProgress.attemptedIds.includes(item.id);
    setPracticeProgress((prev) => ({
      attemptedIds: prev.attemptedIds.includes(item.id) ? prev.attemptedIds : [...prev.attemptedIds, item.id],
      firstAttemptCorrect:
        firstTime && isCorrect && !prev.firstAttemptCorrect.includes(item.id)
          ? [...prev.firstAttemptCorrect, item.id]
          : prev.firstAttemptCorrect,
    }));

    if (isCorrect) {
      if (!solvedPracticeIds.includes(item.id)) {
        setSolvedPracticeIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
        recordActivity(`Solved practice question ${item.id.toUpperCase()}`, 'practice');
      }
      setMistakeQueue((prev) => markMistakeResolved(prev, `prac-${item.id}`));
    } else {
      const world = PRACTICE_WORLDS.find((w) => w.questions.some((q) => q.id === item.id));
      const topic = CORE_TOPICS.find((t) => t.id === world?.topicId);
      setMistakeQueue((prev) =>
        appendMistakeEntry(prev, {
          id: `prac-${item.id}`,
          topicId: world?.topicId || '',
          lessonCode: topic?.code || 'Practice',
          lessonTitle: topic?.title || world?.title || 'Practice',
          source: `Practice Set ${world?.number || ''}`,
          prompt: item.question,
          wrongAnswer: pickedOpt,
          correctAnswer: item.answer,
          options: item.options,
          inputType: 'mcq',
          hint: item.hint,
          explanation: item.explanation,
        })
      );
    }
  };

  const handleRecordMistake = (entry) => {
    setMistakeQueue((prev) => appendMistakeEntry(prev, entry));
  };

  const handleResolveMistake = (mistakeId) => {
    setMistakeQueue((prev) => markMistakeResolved(prev, mistakeId));
    recordActivity('Resolved a mistake in Smart Revision', 'revision');
  };

  const handleToggleBookmark = (wbId) => {
    setWordBookBookmarks((prev) => (prev.includes(wbId) ? prev.filter((x) => x !== wbId) : [...prev, wbId]));
  };

  const handleMarkWordPractised = (wbId) => {
    setWordBookPractised((prev) => (prev.includes(wbId) ? prev : [...prev, wbId]));
  };

  const handleChallengeComplete = (modeKey) => {
    setChallengeProgress((prev) => {
      const next = { ...prev, [`${modeKey}Done`]: true };
      return next;
    });
    const labels = {
      builder: 'Sentence Builder',
      scramble: 'Spelling Scramble',
      match: 'Match Pairs',
    };
    recordActivity(`Completed Word Game: ${labels[modeKey] || modeKey}`, 'challenge');
  };

  const finishQuiz = () => {
    stopNarration();
    const res = scoreAssessment(ASSESSMENT_ITEMS, quizAnswers);
    // Log missed exam questions to Smart Mistake Queue
    res.details.forEach((d) => {
      if (!d.isCorrect) {
        const topic = CORE_TOPICS.find((t) => t.id === d.topicId);
        const orig = ASSESSMENT_ITEMS.find((q) => q.id === d.id);
        setMistakeQueue((prev) =>
          appendMistakeEntry(prev, {
            id: `exam-${d.id}`,
            topicId: d.topicId,
            lessonCode: topic?.code || 'Exam',
            lessonTitle: topic?.title || 'Assessment',
            source: 'Final Exam',
            prompt: d.question,
            wrongAnswer: String(d.userAnswer || ''),
            correctAnswer: d.correctAnswer,
            options: orig?.options || null,
            inputType: 'mcq',
            hint: topic?.summary || 'Review topic rules before retrying.',
            explanation: d.explanation,
          })
        );
      } else {
        setMistakeQueue((prev) => markMistakeResolved(prev, `exam-${d.id}`));
      }
    });
    setLastResult(res);
    setBestScore((prev) => (prev === null || res.correct > prev ? res.correct : prev));
    recordActivity(`Completed Module B Assessment (${res.correct}/${res.total})`, 'assessment');
    playSound(res.correct >= 9 ? 'celebrate' : 'correct', soundEnabled);
    go('results');
  };

  const retryQuiz = () => {
    stopNarration();
    const empty = createEmptyExamProgress();
    setExamStarted(empty.started);
    setQuizAnswers(createEmptyAnswersMap());
    setQuizFlagged([]);
    setQuizShuffled(buildShuffledOptionsMap(ASSESSMENT_ITEMS));
    setQuizIndex(0);
    setLastResult(null);
    go('quiz');
  };

  const confirmReset = () => {
    stopNarration();
    const cleared = resetProgress(false);
    setHero(cleared.hero);
    setStage('welcome');
    if (typeof window !== 'undefined') window.history.replaceState(null, '', '#welcome');
    setMaxStageIndex(0);
    setCompletedLessons(cleared.completedLessons);
    setSolvedPracticeIds(cleared.solvedPracticeIds);
    setBestScore(null);
    setSceneAutoPlay(false);
    setWritingDraft('');
    setWritingChecklist([]);
    setRecentActivity([]);
    setLastActiveDate(null);
    setLessonStates({});
    setWordBookBookmarks([]);
    setWordBookPractised([]);
    setMistakeQueue([]);
    setPracticeProgress(createEmptyPracticeProgress());
    setChallengeProgress(createEmptyChallengeProgress());
    setSelectedLessonIdx(null);
    setExamStarted(false);
    setQuizIndex(0);
    setQuizAnswers(createEmptyAnswersMap());
    setQuizFlagged([]);
    setQuizShuffled(buildShuffledOptionsMap(ASSESSMENT_ITEMS));
    setLastResult(null);
    setConfirmOpen(false);
  };

  const toggleChecklist = (id) => {
    playSound('tap', soundEnabled);
    setWritingChecklist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const result = lastResult || scoreAssessment(ASSESSMENT_ITEMS, quizAnswers);
  const focusedLesson = stage === 'lessons' && selectedLessonIdx !== null ? ALL_LESSONS[selectedLessonIdx] || null : null;
  const focusedSummary = focusedLesson
    ? getLessonPhaseSummary(focusedLesson, lessonStates[focusedLesson.id] || null, {
        legacyCompleted: completedLessons.includes(focusedLesson.id),
      })
    : null;
  const lessonFocus = focusedLesson
    ? {
        lesson: focusedLesson,
        phaseIdx: lessonStates[focusedLesson.id]?.phaseIdx || 0,
        phaseStatuses: focusedSummary?.statuses || {},
        onExit: () => {
          stopNarration();
          playSound('tap', soundEnabled);
          setSelectedLessonIdx(null);
        },
      }
    : null;

  return (
    <ErrorBoundary>
      <AppShell
        stage={stage}
        hero={hero}
        completedLessonsCount={completedLessons.length}
        totalLessonsCount={CORE_TOPICS.length}
        soundEnabled={soundEnabled}
        lessonFocus={lessonFocus}
        onToggleSound={toggleSound}
        onOpenSettings={() => setSettingsOpen(true)}
        onHome={() => go('welcome')}
        onGo={go}
      >
        {stage === 'welcome' ? (
          <WelcomePage
            hero={hero}
            onSelectHero={setHero}
            soundEnabled={soundEnabled}
            hasSavedProgress={hasInitialProgress || completedLessons.length > 0 || solvedPracticeIds.length > 0 || bestScore !== null}
            completedLessons={completedLessons}
            completedLessonsCount={completedLessons.length}
            onStart={() => go('dashboard')}
            onOpenDashboard={() => go('dashboard')}
            onSelectTopic={openLessonByIdx}
          />
        ) : null}

        {stage === 'dashboard' ? (
          <DashboardPage
            hero={hero}
            completedLessons={completedLessons}
            solvedPracticeIds={solvedPracticeIds}
            bestScore={bestScore}
            examInProgressCount={Object.keys(quizAnswers).length}
            recentActivity={recentActivity}
            lessonStates={lessonStates}
            wordBookBookmarksCount={wordBookBookmarks.length}
            openMistakesCount={mistakeQueue.filter((m) => !m.resolved).length}
            challengeProgress={challengeProgress}
            onOpenLesson={openLessonByIdx}
            onOpenLessons={() => go('lessons')}
            onOpenRevision={() => go('revision')}
            onOpenPractice={() => go('practice')}
            onOpenChallenge={() => go('challenge')}
            onOpenQuiz={() => go('quiz')}
            onOpenProgress={() => go('finish')}
          />
        ) : null}

        {stage === 'lessons' ? (
          <LessonsPage
            hero={hero}
            soundEnabled={soundEnabled}
            sceneAutoPlay={sceneAutoPlay}
            onSceneAutoPlayChange={setSceneAutoPlay}
            selectedLessonIdx={selectedLessonIdx}
            onSelectLessonIdx={setSelectedLessonIdx}
            completedLessons={completedLessons}
            solvedPracticeIds={solvedPracticeIds}
            lessonStates={lessonStates}
            onSaveLessonState={handleSaveLessonState}
            onLessonComplete={handleLessonComplete}
            onOpenPractice={() => go('practice')}
            onOpenRevision={() => go('revision')}
            onOpenChallenge={() => go('challenge')}
            onOpenQuiz={() => go('quiz')}
            onRecordMistake={handleRecordMistake}
            wordBookBookmarks={wordBookBookmarks}
            onToggleBookmark={handleToggleBookmark}
          />
        ) : null}

        {stage === 'revision' ? (
          <RevisionPage
            soundEnabled={soundEnabled}
            completedLessons={completedLessons}
            lessonStates={lessonStates}
            wordBookBookmarks={wordBookBookmarks}
            wordBookPractised={wordBookPractised}
            mistakeQueue={mistakeQueue}
            onToggleBookmark={handleToggleBookmark}
            onMarkWordPractised={handleMarkWordPractised}
            onResolveMistake={handleResolveMistake}
            onRecordMistake={handleRecordMistake}
            onSaveLessonState={handleSaveLessonState}
            onOpenLesson={openLessonByIdx}
          />
        ) : null}

        {stage === 'practice' ? (
          <PracticePage
            soundEnabled={soundEnabled}
            solvedPracticeIds={solvedPracticeIds}
            practiceProgress={practiceProgress}
            onPracticeAttempt={handlePracticeAttempt}
            onOpenRevision={() => go('revision')}
            onOpenChallenge={() => go('challenge')}
            onOpenQuiz={() => go('quiz')}
          />
        ) : null}

        {stage === 'challenge' ? (
          <ChallengePage
            soundEnabled={soundEnabled}
            challengeProgress={challengeProgress}
            onChallengeComplete={handleChallengeComplete}
            onOpenQuiz={() => go('quiz')}
          />
        ) : null}

        {stage === 'quiz' ? (
          <QuizPage
            soundEnabled={soundEnabled}
            initialStarted={examStarted}
            onStartedChange={setExamStarted}
            flagged={quizFlagged}
            onFlaggedChange={setQuizFlagged}
            quizIndex={quizIndex}
            onIndexChange={setQuizIndex}
            answers={quizAnswers}
            shuffledOptionsMap={quizShuffled}
            onSelect={(id, val) => setQuizAnswers((prev) => ({ ...prev, [id]: val }))}
            onSubmit={finishQuiz}
            writingDraft={writingDraft}
            onDraftChange={setWritingDraft}
            writingChecklist={writingChecklist}
            onToggleChecklist={toggleChecklist}
          />
        ) : null}

        {stage === 'results' ? (
          <ResultsPage
            soundEnabled={soundEnabled}
            result={result}
            completedLessons={completedLessons}
            lessonStates={lessonStates}
            practiceProgress={practiceProgress}
            solvedPracticeIds={solvedPracticeIds}
            writingDraft={writingDraft}
            writingChecklist={writingChecklist}
            onRetry={retryQuiz}
            onOpenLesson={openLessonByIdx}
            onReviewLessons={() => { setSelectedLessonIdx(null); go('lessons'); }}
            onOpenRevision={() => go('revision')}
            onOpenPractice={() => go('practice')}
            onClaimBadge={() => go('finish')}
          />
        ) : null}

        {stage === 'finish' ? (
          <FinishPage
            soundEnabled={soundEnabled}
            completedLessons={completedLessons}
            solvedPracticeCount={solvedPracticeIds.length}
            totalPracticeCount={totalPracticeCount}
            bestScore={bestScore}
            lastScore={lastResult ? lastResult.correct : null}
            challengeProgress={challengeProgress}
            wordBookBookmarksCount={wordBookBookmarks.length}
            onOpenLessons={() => go('lessons')}
            onPlayAgain={() => setConfirmOpen(true)}
          />
        ) : null}
      </AppShell>

      <SettingsModal
        open={settingsOpen}
        hero={hero}
        soundEnabled={soundEnabled}
        onSelectHero={(h) => {
          playSound('tap', soundEnabled);
          setHero(h);
        }}
        onToggleSound={toggleSound}
        onRequestReset={() => setConfirmOpen(true)}
        onClose={() => setSettingsOpen(false)}
      />

      <ConfirmModal
        open={confirmOpen}
        title="Reset all learning progress?"
        message="This clears your completed lessons, practice history, Word Book saves, mistake log, saved assessment answers, and writing draft on this device."
        confirmLabel="Yes, reset progress"
        onConfirm={confirmReset}
        onCancel={() => setConfirmOpen(false)}
      />
    </ErrorBoundary>
  );
}
