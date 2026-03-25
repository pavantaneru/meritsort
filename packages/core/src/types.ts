import { z } from "zod";

export const parsedAnswerSchema = z.object({
  candidateId: z.string(),
  candidateLabel: z.string(),
  rowIndex: z.number().int().nonnegative(),
  text: z.string(),
  isBlank: z.boolean()
});

export const parsedQuestionSchema = z.object({
  id: z.string(),
  label: z.string(),
  columnKey: z.string(),
  answers: z.array(parsedAnswerSchema)
});

export const parsedWorkbookSchema = z.object({
  candidateIdentifierColumn: z.string().nullable(),
  sheetName: z.string(),
  sourceColumns: z.array(z.string()),
  questions: z.array(parsedQuestionSchema),
  rowCount: z.number().int().nonnegative()
});

export type ParsedAnswer = z.infer<typeof parsedAnswerSchema>;
export type ParsedQuestion = z.infer<typeof parsedQuestionSchema>;
export type ParsedWorkbook = z.infer<typeof parsedWorkbookSchema>;

export type PairwiseDecision = "A" | "B";

export interface RankingEntry {
  candidateId: string;
  candidateLabel: string;
  rank: number;
  rowIndex: number;
}

export interface QuestionRanking {
  questionId: string;
  questionLabel: string;
  entries: RankingEntry[];
}

export interface CandidateAggregateScore {
  candidateId: string;
  candidateLabel: string;
  totalScore: number;
  finalRank: number;
  questionRanks: Record<string, number>;
}

export interface ComparisonInput {
  left: ParsedAnswer;
  right: ParsedAnswer;
}

export interface ComparisonRecord {
  leftCandidateId: string;
  rightCandidateId: string;
  winnerCandidateId: string;
  questionId: string;
  rawResponse: string;
  promptVersion: string;
  latencyMs: number;
  model: string;
  attempt: number;
}
