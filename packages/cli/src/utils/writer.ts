import { access, writeFile } from "node:fs/promises";

import { logger } from "../logger";

export type WriteResult = "created" | "overwrote" | "skipped";

export type Writer = (
  path: string,
  shown: string,
  code: string,
) => Promise<WriteResult>;

const exists = (path: string): Promise<boolean> =>
  access(path).then(
    () => true,
    () => false,
  );

export const createWriter = (force: boolean): Writer => {
  const canAsk = Boolean(process.stdin.isTTY && process.stderr.isTTY);
  let overwriteAll = force;

  const mayOverwrite = async (shown: string): Promise<boolean> => {
    if (overwriteAll) return true;
    if (!canAsk) {
      logger.warn(
        `Skipped ${shown}: it already exists. Use --force to overwrite it.`,
      );
      return false;
    }
    const answer = await logger.ask(
      `${shown} already exists. Overwrite it? (y)es, (n)o, (a)ll [n]`,
    );
    if (answer === "a" || answer === "all") overwriteAll = true;
    return overwriteAll || answer === "y" || answer === "yes";
  };

  return async (path, shown, code) => {
    const existed = await exists(path);
    if (existed && !(await mayOverwrite(shown))) return "skipped";
    await writeFile(path, `${code}\n`);
    return existed ? "overwrote" : "created";
  };
};
