import { readFile } from "node:fs/promises";

import { QuestionStatus, RunStatus } from "@prisma/client";
import { XaiProvider, COMPARISON_PROMPT_VERSION } from "@meritsort/ai";
import { buildExportWorkbook, computeBordaScores, parseWorkbook, rankQuestionAnswers, type ParsedAnswer } from "@meritsort/core";

import { db } from "./db";
import { getEnv } from "./env";
import { persistBuffer } from "./fs";

const getProvider = () => {
  const env = getEnv();
  return new XaiProvider(env.XAI_API_KEY, env.XAI_MODEL);
};

const compareWithRetries = async ({
  runId,
  questionId,
  left,
  right
}: {
  runId: string;
  questionId: string;
  left: ParsedAnswer;
  right: ParsedAnswer;
}) => {
  const env = getEnv();
  let lastError: unknown;

  for (let attempt = 1; attempt <= env.MAX_COMPARE_RETRIES; attempt += 1) {
    const startedAt = Date.now();

    try {
      const response = await getProvider().compareAnswers({
        question: (await db.question.findUniqueOrThrow({ where: { id: questionId } })).label,
        answerA: left.text,
        answerB: right.text
      });

      const winnerCandidateId = response.winner === "A" ? left.candidateId : right.candidateId;
      const leftAnswer = await db.answer.findFirstOrThrow({
        where: {
          questionId,
          candidate: { externalId: left.candidateId }
        }
      });
      const rightAnswer = await db.answer.findFirstOrThrow({
        where: {
          questionId,
          candidate: { externalId: right.candidateId }
        }
      });

      await db.comparison.create({
        data: {
          runId,
          questionId,
          leftAnswerId: leftAnswer.id,
          rightAnswerId: rightAnswer.id,
          winnerAnswerId: response.winner === "A" ? leftAnswer.id : rightAnswer.id,
          leftCandidateId: left.candidateId,
          rightCandidateId: right.candidateId,
          winnerCandidateId,
          rawResponse: response.rawResponse,
          promptVersion: COMPARISON_PROMPT_VERSION,
          model: response.model,
          latencyMs: Date.now() - startedAt,
          attempt
        }
      });

      return response.winner;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

const recalculateFinalResults = async (runId: string) => {
  const env = getEnv();
  const run = await db.run.findUnique({
    where: { id: runId },
    include: {
      questions: {
        where: { enabled: true },
        orderBy: { createdAt: "asc" },
        include: {
          rankings: {
            include: {
              candidate: true
            },
            orderBy: { rank: "asc" }
          }
        }
      },
      candidates: {
        orderBy: { rowIndex: "asc" }
      }
    }
  });

  if (!run) {
    return;
  }

  const completedQuestions = run.questions.filter((question) => question.status === QuestionStatus.COMPLETED);
  if (completedQuestions.length !== run.questions.length) {
    return;
  }

  const rankings = completedQuestions.map((question) => ({
    questionId: question.externalId,
    questionLabel: question.label,
    entries: question.rankings.map((entry) => ({
      candidateId: entry.candidate.externalId,
      candidateLabel: entry.candidate.label,
      rank: entry.rank,
      rowIndex: entry.candidate.rowIndex
    }))
  }));

  const aggregates = computeBordaScores(rankings);

  await db.$transaction([
    db.finalResult.deleteMany({ where: { runId } }),
    ...aggregates.map((aggregate) =>
      db.finalResult.create({
        data: {
          runId,
          candidateId: run.candidates.find((candidate) => candidate.externalId === aggregate.candidateId)!.id,
          totalScore: aggregate.totalScore,
          finalRank: aggregate.finalRank
        }
      })
    ),
    db.run.update({
      where: { id: runId },
      data: {
        status: RunStatus.COMPLETED
      }
    })
  ]);

  const sourceBuffer = await readFile(run.sourceWorkbookPath);
  const parsedWorkbook = parseWorkbook(sourceBuffer);
  const exportBuffer = buildExportWorkbook(sourceBuffer, parsedWorkbook, rankings, aggregates);
  const exportPath = await persistBuffer(env.EXPORT_DIR, `${run.id}.xlsx`, exportBuffer);

  await db.run.update({
    where: { id: runId },
    data: {
      exportWorkbookPath: exportPath
    }
  });
};

export const processQuestionEvaluation = async ({
  runId,
  questionId
}: {
  runId: string;
  questionId: string;
}) => {
  await db.question.update({
    where: { id: questionId },
    data: {
      status: QuestionStatus.RUNNING,
      errorMessage: null
    }
  });

  await db.run.update({
    where: { id: runId },
    data: {
      status: RunStatus.RUNNING,
      errorMessage: null
    }
  });

  const question = await db.question.findUnique({
    where: { id: questionId },
    include: {
      answers: {
        include: {
          candidate: true
        }
      }
    }
  });

  if (!question) {
    throw new Error(`Question not found: ${questionId}`);
  }

  try {
    const ranking = await rankQuestionAnswers(
      question.externalId,
      question.label,
      question.answers.map((answer) => ({
        candidateId: answer.candidate.externalId,
        candidateLabel: answer.candidate.label,
        rowIndex: answer.candidate.rowIndex,
        text: answer.text,
        isBlank: answer.isBlank
      })),
      (comparison) =>
        compareWithRetries({
          runId,
          questionId,
          left: comparison.left,
          right: comparison.right
        })
    );

    await db.$transaction([
      db.questionRanking.deleteMany({ where: { questionId } }),
      ...ranking.entries.map((entry) =>
        db.questionRanking.create({
          data: {
            runId,
            questionId,
            candidateId: question.answers.find((answer) => answer.candidate.externalId === entry.candidateId)!.candidateId,
            rank: entry.rank
          }
        })
      ),
      db.question.update({
        where: { id: questionId },
        data: {
          status: QuestionStatus.COMPLETED
        }
      })
    ]);

    await recalculateFinalResults(runId);
  } catch (error) {
    await db.question.update({
      where: { id: questionId },
      data: {
        status: QuestionStatus.FAILED,
        errorMessage: error instanceof Error ? error.message : "Unknown evaluation error"
      }
    });

    await db.run.update({
      where: { id: runId },
      data: {
        status: RunStatus.FAILED,
        errorMessage: error instanceof Error ? error.message : "Unknown evaluation error"
      }
    });

    throw error;
  }
};
