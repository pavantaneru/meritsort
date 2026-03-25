import { Worker } from "bullmq";

import { processQuestionEvaluation } from "./lib/evaluation";
import { getEnv } from "./lib/env";
import { EVALUATION_QUEUE } from "./lib/queue";
import { getRedis } from "./lib/redis";

const worker = new Worker(
  EVALUATION_QUEUE,
  async (job) => {
    await processQuestionEvaluation(job.data);
  },
  {
    connection: getRedis(),
    concurrency: 2
  }
);

worker.on("completed", (job) => {
  console.log(`Completed ${job.id}`);
});

worker.on("failed", (job, error) => {
  console.error(`Failed ${job?.id}:`, error);
});

console.log(`MeritSort worker listening on ${getEnv().REDIS_URL}`);
