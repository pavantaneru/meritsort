import type { CandidateAggregateScore, QuestionRanking } from "./types";

export const computeBordaScores = (rankings: QuestionRanking[]): CandidateAggregateScore[] => {
  const scoreMap = new Map<string, CandidateAggregateScore>();

  rankings.forEach((ranking) => {
    const participantCount = ranking.entries.length;

    ranking.entries.forEach((entry) => {
      const score = participantCount - entry.rank + 1;
      const current = scoreMap.get(entry.candidateId) ?? {
        candidateId: entry.candidateId,
        candidateLabel: entry.candidateLabel,
        totalScore: 0,
        finalRank: 0,
        questionRanks: {}
      };

      current.totalScore += score;
      current.questionRanks[ranking.questionId] = entry.rank;

      scoreMap.set(entry.candidateId, current);
    });
  });

  return [...scoreMap.values()]
    .sort((a, b) => {
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }

      const aRow = extractRowIndex(a.candidateId);
      const bRow = extractRowIndex(b.candidateId);
      return aRow - bRow;
    })
    .map((entry, index) => ({
      ...entry,
      finalRank: index + 1
    }));
};

const extractRowIndex = (candidateId: string) => Number(candidateId.replace("row-", "")) || 0;
