export type DiagnosticCategory = "error" | "warning" | "suggestion" | "message";

export interface Diagnostic {
  message: string;
  category: DiagnosticCategory;
  line?: number;
  column?: number;
  code?: string;
}

export const positionAt = (
  code: string,
  offset: number,
): { line: number; column: number } => {
  const lines = code.slice(0, offset).split("\n");
  return { line: lines.length, column: lines.at(-1)!.length + 1 };
};
