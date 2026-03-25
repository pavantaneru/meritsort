import { RunStatus } from "@prisma/client";
import { parseWorkbook } from "@meritsort/core";

import { db } from "./db";
import { getEnv } from "./env";
import { persistBuffer } from "./fs";
import { getEvaluationQueue } from "./queue";

export const createRunFromWorkbook = async ({
  fileBuffer,
  sourceFilename,
  enabledQuestionIds
}: {
  fileBuffer: Buffer;
  sourceFilename: string;
  enabledQuestionIds: string[];
}) => {
  const env = getEnv();
  const parsedWorkbook = parseWorkbook(fileBuffer);
  const workbookPath = await persistBuffer(env.UPLOAD_DIR, `${Date.now()}-${sourceFilename}`, fileBuffer);

  const run = await db.run.create({
    data: {
      status: RunStatus.QUEUED,
      sourceFilename,
      sourceSheetName: parsedWorkbook.sheetName,
      sourceWorkbookPath: workbookPath,
      candidateIdentifier: parsedWorkbook.candidateIdentifierColumn,
      rowCount: parsedWorkbook.rowCount,
      enabledQuestionIds
    }
  });

  const candidateSeeds = parsedWorkbook.questions[0]?.answers ?? [];

  if (candidateSeeds.length > 0) {
    await db.candidate.createMany({
      data: candidateSeeds.map((answer) => ({
        runId: run.id,
        externalId: answer.candidateId,
        label: answer.candidateLabel,
        rowIndex: answer.rowIndex
      }))
    });
  }

  if (parsedWorkbook.questions.length > 0) {
    await db.question.createMany({
      data: parsedWorkbook.questions.map((question) => ({
        runId: run.id,
        externalId: question.id,
        label: question.label,
        columnKey: question.columnKey,
        enabled: enabledQuestionIds.includes(question.id)
      }))
    });
  }

  const [createdCandidates, createdQuestions] = await Promise.all([
    db.candidate.findMany({
      where: { runId: run.id }
    }),
    db.question.findMany({
      where: { runId: run.id }
    })
  ]);

  const candidateMap = new Map(createdCandidates.map((candidate) => [candidate.externalId, candidate.id]));
  const questionMap = new Map(createdQuestions.map((question) => [question.externalId, question.id]));

  for (const question of parsedWorkbook.questions) {
    const createdQuestionId = questionMap.get(question.id);

    if (!createdQuestionId) {
      continue;
    }

    await db.answer.createMany({
      data: question.answers.map((answer) => ({
        runId: run.id,
        questionId: createdQuestionId,
        candidateId: candidateMap.get(answer.candidateId)!,
        text: answer.text,
        isBlank: answer.isBlank
      }))
    });

    if (enabledQuestionIds.includes(question.id)) {
      await getEvaluationQueue().add(
        `run:${run.id}:question:${createdQuestionId}`,
        {
          runId: run.id,
          questionId: createdQuestionId
        },
        {
          attempts: env.MAX_COMPARE_RETRIES,
          removeOnComplete: 100,
          removeOnFail: 100
        }
      );
    }
  }

  return {
    runId: run.id,
    parsedWorkbook
  };
};
