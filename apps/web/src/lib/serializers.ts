import type { Run, RunStatus, QuestionStatus } from "@prisma/client";

export interface RunListItem {
  id: string;
  status: RunStatus;
  sourceFilename: string;
  createdAt: string;
  updatedAt: string;
  totalCandidates: number;
  enabledQuestions: number;
}

export const serializeRunListItem = (
  run: Run & {
    questions: Array<{ id: string }>;
    _count: {
      candidates: number;
    };
  }
): RunListItem => ({
  id: run.id,
  status: run.status,
  sourceFilename: run.sourceFilename,
  createdAt: run.createdAt.toISOString(),
  updatedAt: run.updatedAt.toISOString(),
  totalCandidates: run._count.candidates,
  enabledQuestions: run.questions.length
});

export interface QuestionProgress {
  id: string;
  label: string;
  status: QuestionStatus;
  errorMessage: string | null;
}
