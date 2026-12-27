export function shuffleArray(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normaliseText(value, caseSensitive = false) {
  if (typeof value !== 'string') return '';
  const collapsed = value
    .replace(/[\u2018\u2019]/g, "'")
    .trim()
    .replace(/\s+/g, ' ');
  return caseSensitive ? collapsed : collapsed.toLowerCase();
}

export function checkAnswer(item, value) {
  if (!item || typeof value !== 'string') return false;
  const cs = Boolean(item.caseSensitive);
  return normaliseText(value, cs) === normaliseText(item.answer, cs);
}

export function checkOrderedTokens(pickedTokens, expectedTokens) {
  if (!Array.isArray(pickedTokens) || !Array.isArray(expectedTokens)) return false;
  if (pickedTokens.length !== expectedTokens.length) return false;
  return pickedTokens.every((tok, idx) => tok.trim() === expectedTokens[idx].trim());
}

export function buildShuffledOptionsMap(items, rng = Math.random) {
  const map = {};
  for (const item of items) {
    map[item.id] = shuffleArray(item.options ?? [], rng);
  }
  return map;
}

export function scoreAssessment(items, answersMap) {
  const details = items.map((item) => {
    const userAnswer = answersMap?.[item.id] ?? null;
    const isCorrect = userAnswer !== null && checkAnswer(item, userAnswer);
    return {
      id: item.id,
      topicId: item.topicId,
      question: item.question,
      userAnswer,
      correctAnswer: item.answer,
      isCorrect,
      explanation: item.explanation,
    };
  });

  const total = items.length;
  const correct = details.filter((d) => d.isCorrect).length;
  const wrong = total - correct;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  const byTopic = {};
  for (const d of details) {
    if (!byTopic[d.topicId]) byTopic[d.topicId] = { correct: 0, total: 0 };
    byTopic[d.topicId].total += 1;
    if (d.isCorrect) byTopic[d.topicId].correct += 1;
  }

  return { total, correct, wrong, percentage, byTopic, details };
}

export function createEmptyAnswersMap() {
  return {};
}
