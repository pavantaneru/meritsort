import { z } from "zod";

export const pairwiseDecisionSchema = z.object({
  winner: z.enum(["A", "B"])
});

export type PairwiseDecisionResult = z.infer<typeof pairwiseDecisionSchema> & {
  rawResponse: string;
  model: string;
};

export interface CompareAnswersInput {
  question: string;
  answerA: string;
  answerB: string;
}

export interface LlmProvider {
  compareAnswers(input: CompareAnswersInput): Promise<PairwiseDecisionResult>;
}
