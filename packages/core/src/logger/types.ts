interface Logger {
  info: (message: string) => void;
  success: (message: string) => void;
  warn: (message: string) => void;
  error: (error: unknown, file?: string) => void;
  fail: (error: unknown) => never;
  ask: (question: string) => Promise<string>;
}

export type { Logger };
