import { db } from "./db";

export const getRunSummary = async (runId: string) => {
  const run = await db.run.findUnique({
    where: { id: runId },
    include: {
      candidates: {
        orderBy: { rowIndex: "asc" }
      },
      questions: {
        where: { enabled: true },
        orderBy: { createdAt: "asc" }
      },
      finalResults: {
        orderBy: { finalRank: "asc" },
        include: {
          candidate: true
        }
      },
      questionRankings: {
        include: {
          candidate: true,
          question: true
        },
        orderBy: [{ question: { createdAt: "asc" } }, { rank: "asc" }]
      },
      _count: {
        select: {
          comparisons: true
        }
      }
    }
  });

  if (!run) {
    return null;
  }

  return {
    id: run.id,
    status: run.status,
    sourceFilename: run.sourceFilename,
    createdAt: run.createdAt.toISOString(),
    updatedAt: run.updatedAt.toISOString(),
    exportReady: Boolean(run.exportWorkbookPath),
    errorMessage: run.errorMessage,
    comparisonCount: run._count.comparisons,
    questions: run.questions.map((question) => ({
      id: question.id,
      label: question.label,
      status: question.status,
      errorMessage: question.errorMessage
    })),
    leaderboard: run.finalResults.map((result) => ({
      candidateId: result.candidate.externalId,
      candidateLabel: result.candidate.label,
      totalScore: result.totalScore,
      finalRank: result.finalRank
    })),
    rankings: run.questions.map((question) => ({
      questionId: question.id,
      questionLabel: question.label,
      entries: run.questionRankings
        .filter((entry) => entry.questionId === question.id)
        .map((entry) => ({
          candidateId: entry.candidate.externalId,
          candidateLabel: entry.candidate.label,
          rank: entry.rank
        }))
    }))
  };
};
