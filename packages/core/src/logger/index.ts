/// <reference types="node" />

import type { Logger } from "./types";
import { createInterface } from "node:readline/promises";

const PREFIX = "[svgt]";

const useColor = (): boolean => {
  const { env } = process;
  if ("NO_COLOR" in env && env.NO_COLOR !== "") return false;
  if ("FORCE_COLOR" in env) return env.FORCE_COLOR !== "0";
  return Boolean(process.stderr.isTTY) && env.TERM !== "dumb";
};

const COLOR = useColor();

type Paint = (text: string) => string;

const paint =
  (open: number, close: number): Paint =>
  (text) =>
    COLOR ? `\x1b[${open}m${text}\x1b[${close}m` : text;

export const colors: Record<
  "bold" | "dim" | "red" | "green" | "yellow" | "cyan",
  Paint
> = {
  bold: paint(1, 22),
  dim: paint(2, 22),
  red: paint(31, 39),
  green: paint(32, 39),
  yellow: paint(33, 39),
  cyan: paint(36, 39),
};

const stripPrefix = (message: string): string =>
  message.startsWith(`${PREFIX} `) ? message.slice(PREFIX.length + 1) : message;

const toMessage = (value: unknown): string =>
  stripPrefix(value instanceof Error ? value.message : String(value));

const write = (
  label: string,
  color: (text: string) => string,
  message: string,
): void => {
  process.stderr.write(
    `${colors.dim(PREFIX)} ${color(colors.bold(label))} ${message}\n`,
  );
};

const ask = async (question: string): Promise<string> => {
  const rl = createInterface({
    input: process.stdin,
    output: process.stderr,
  });
  rl.once("SIGINT", () => {
    process.stderr.write("\n");
    process.exit(130);
  });
  try {
    const answer = await rl.question(
      `${colors.dim(PREFIX)} ${colors.cyan(colors.bold("?"))} ${question} `,
    );
    return answer.trim().toLowerCase();
  } finally {
    rl.close();
  }
};

export const logger: Logger = {
  info: (message: string): void => write("info", colors.cyan, message),
  success: (message: string): void => write("done", colors.green, message),
  warn: (message: string): void => write("warn", colors.yellow, message),
  error: (error: unknown, file?: string): void =>
    write(
      "error",
      colors.red,
      file ? `${colors.bold(file)}: ${toMessage(error)}` : toMessage(error),
    ),
  fail: (error: unknown): never => {
    logger.error(error);
    process.exit(1);
  },
  ask,
};
