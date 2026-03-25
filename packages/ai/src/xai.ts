import { generateObject } from "ai";
import { createXai } from "@ai-sdk/xai";

import { buildComparisonPrompt } from "./prompts";
import type { CompareAnswersInput, LlmProvider, PairwiseDecisionResult } from "./provider";
import { pairwiseDecisionSchema } from "./provider";

export class XaiProvider implements LlmProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model: string
  ) {}

  async compareAnswers(input: CompareAnswersInput): Promise<PairwiseDecisionResult> {
    const xai = createXai({
      apiKey: this.apiKey
    });

    const response = await generateObject({
      model: xai(this.model),
      schema: pairwiseDecisionSchema,
      prompt: buildComparisonPrompt({
        question: input.question,
        answerA: input.answerA,
        answerB: input.answerB
      })
    });

    return {
      winner: response.object.winner,
      rawResponse: JSON.stringify(response.object),
      model: this.model
    };
  }
}
