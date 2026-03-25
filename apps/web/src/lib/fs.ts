import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const ensureDir = async (dir: string) => {
  await mkdir(dir, { recursive: true });
};

export const persistBuffer = async (dir: string, filename: string, buffer: Buffer) => {
  await ensureDir(dir);
  const target = path.join(dir, filename);
  await writeFile(target, buffer);
  return target;
};
