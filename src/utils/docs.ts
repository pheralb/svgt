import core from "../../packages/core/README.md?raw";
import cli from "../../packages/cli/README.md?raw";
import mcp from "../../packages/mcp/README.md?raw";

export const docsMarkdown = { index: core, cli, mcp } satisfies Record<
  string,
  string
>;

export type DocsPage = keyof typeof docsMarkdown;
