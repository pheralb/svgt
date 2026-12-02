import type { ToolMetadata } from "xmcp";

type Annotations = NonNullable<ToolMetadata["annotations"]>;

export const readOnly = (title: string): Annotations => ({
  title,
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
});

export const writesFiles = (title: string): Annotations => ({
  title,
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: true,
  openWorldHint: false,
});
