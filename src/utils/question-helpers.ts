import type {
  Question,
  RevisionAnswer,
  RevisionQuestionAttempt,
} from "../types/revision";

export const normalizeQuestion = (q: Question): Question => ({
  ...q,
  text: q.question ?? q.text ?? "",
  options: [...(q.options ?? [])].sort(
    (a, b) =>
      (a.displayOrder ?? a.position ?? 0) -
      (b.displayOrder ?? b.position ?? 0),
  ),
});

export const extractAnswersFromQuestions = (
  questions: Question[],
): Record<number, RevisionAnswer> =>
  questions.reduce<Record<number, RevisionAnswer>>((acc, q) => {
    const attempt: RevisionQuestionAttempt | undefined =
      q.currentSessionAttempt ??
      ((q as unknown as Record<string, unknown>).attempt as
        | RevisionQuestionAttempt
        | undefined);
    if (!attempt) return acc;
    const selectedOptionIds = attempt.selectedOptionIds ?? [];
    const correctIdsFromOptions = (q.options || [])
      .filter((o) => o.isCorrect)
      .map((o) => o.id);
    acc[q.id] = {
      selectedOptionIds,
      isCorrect: attempt.isCorrect,
      correctOptionIds:
        correctIdsFromOptions.length > 0 ? correctIdsFromOptions : selectedOptionIds,
      pointsEarned: attempt.pointsAwarded,
    };
    return acc;
  }, {});

export const mergeQuestionsById = (
  current: Question[],
  incoming: Question[],
): Question[] => {
  const map = new Map<number, Question>();
  [...current, ...incoming].forEach((q) => map.set(q.id, q));
  return Array.from(map.values()).sort((a, b) => a.id - b.id);
};
