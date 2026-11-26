import { styleText } from "node:util";

const CANCEL_ERRORS = new Set(["ExitPromptError", "AbortPromptError"]);

export const isCancel = (error: unknown): boolean =>
  error instanceof Error && CANCEL_ERRORS.has(error.name);

export const cancelOnEscape = (): {
  signal: AbortSignal;
  dispose: () => void;
} => {
  const controller = new AbortController();
  const onKeypress = (_: string, key?: { name?: string }): void => {
    if (key?.name === "escape") controller.abort();
  };
  process.stdin.on("keypress", onKeypress);
  return {
    signal: controller.signal,
    dispose: () => process.stdin.off("keypress", onKeypress),
  };
};

type Key = [key: string, action: string];

export const keysHelpTip = (keys: Key[]): string =>
  [...keys, ["esc", "cancel"] satisfies Key]
    .map(
      ([key, action]) =>
        `${styleText("bold", key)} ${styleText("dim", action)}`,
    )
    .join(styleText("dim", " • "));
