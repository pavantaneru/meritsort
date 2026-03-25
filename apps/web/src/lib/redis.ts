import IORedis from "ioredis";

import { getEnv } from "./env";

declare global {
  var __redis: IORedis | undefined;
}

export const getRedis = () => {
  if (global.__redis) {
    return global.__redis;
  }

  const redis = new IORedis(getEnv().REDIS_URL, {
    maxRetriesPerRequest: null
  });

  if (process.env.NODE_ENV !== "production") {
    global.__redis = redis;
  }

  return redis;
};
