import type { ComparisonInput, PairwiseDecision, ParsedAnswer, QuestionRanking } from "./types";

export interface PairwiseComparator {
  (comparison: ComparisonInput): Promise<PairwiseDecision>;
}

const stableSort = (answers: ParsedAnswer[]) =>
  [...answers].sort((a, b) => a.rowIndex - b.rowIndex);

const merge = async (
  left: ParsedAnswer[],
  right: ParsedAnswer[],
  comparator: PairwiseComparator
): Promise<ParsedAnswer[]> => {
  const merged: ParsedAnswer[] = [];
  let leftIndex = 0;
  let rightIndex = 0;

  while (leftIndex < left.length && rightIndex < right.length) {
    const decision = await comparator({
      left: left[leftIndex],
      right: right[rightIndex]
    });

    if (decision === "A") {
      merged.push(left[leftIndex]);
      leftIndex += 1;
    } else {
      merged.push(right[rightIndex]);
      rightIndex += 1;
    }
  }

  return [
    ...merged,
    ...left.slice(leftIndex),
    ...right.slice(rightIndex)
  ];
};

const mergeSortAnswers = async (
  answers: ParsedAnswer[],
  comparator: PairwiseComparator
): Promise<ParsedAnswer[]> => {
  if (answers.length <= 1) {
    return answers;
  }

  const midpoint = Math.floor(answers.length / 2);
  const left = await mergeSortAnswers(answers.slice(0, midpoint), comparator);
  const right = await mergeSortAnswers(answers.slice(midpoint), comparator);

  return merge(left, right, comparator);
};

export const rankQuestionAnswers = async (
  questionId: string,
  questionLabel: string,
  answers: ParsedAnswer[],
  comparator: PairwiseComparator
): Promise<QuestionRanking> => {
  const nonBlank = stableSort(answers.filter((answer) => !answer.isBlank));
  const blank = stableSort(answers.filter((answer) => answer.isBlank));
  const rankedNonBlank = await mergeSortAnswers(nonBlank, comparator);
  const ranked = [...rankedNonBlank, ...blank];

  return {
    questionId,
    questionLabel,
    entries: ranked.map((answer, index) => ({
      candidateId: answer.candidateId,
      candidateLabel: answer.candidateLabel,
      rank: index + 1,
      rowIndex: answer.rowIndex
    }))
  };
};
