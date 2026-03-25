import { Queue } from "bullmq";

import { getRedis } from "./redis";

export const EVALUATION_QUEUE = "evaluation";

export interface EvaluationJobPayload {
  runId: string;
  questionId: string;
}

declare global {
  var __evaluationQueue: Queue<EvaluationJobPayload> | undefined;
}

export const getEvaluationQueue = () => {
  if (global.__evaluationQueue) {
    return global.__evaluationQueue;
  }

  const evaluationQueue = new Queue<EvaluationJobPayload>(EVALUATION_QUEUE, {
    connection: getRedis()
  });

  if (process.env.NODE_ENV !== "production") {
    global.__evaluationQueue = evaluationQueue;
  }

  return evaluationQueue;
};
