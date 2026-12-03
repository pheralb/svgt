import type { DocsPage } from "@/utils/docs";

type PromptBuilder = (docsUrl: string) => string;

const FRAMEWORKS =
  "React, Preact, Solid, Svelte, Vue, Angular, Astro or Web Components";

const prompts: Record<DocsPage, PromptBuilder> = {
  index: (docsUrl) =>
    [
      "Set up svgt in this project to turn SVG into components.",
      "",
      `1. Read ${docsUrl} for the full API, and follow it over what you remember about svgt.`,
      `2. Find which framework this project uses (${FRAMEWORKS}). If it isn't one of them, or it uses more than one, stop and ask me.`,
      "3. Install svgt with the project's package manager. If a release-age policy blocks the install, stop and ask me instead of changing it.",
      '4. Import transform() from the framework\'s own entry point (for example "@svgt/core/react") so only that framework is bundled.',
      "5. Match the project's conventions: TypeScript or JavaScript, component naming, and where components live. Pick the transform() options that fit them.",
      "6. Ask me where the SVGs come from and what to build with them before writing the integration.",
    ].join("\n"),
  cli: (docsUrl) =>
    [
      "Use @svgt/cli to turn this project's SVG files into components.",
      "",
      `1. Read ${docsUrl} for every option, and follow it over what you remember about the CLI.`,
      "2. Check that Node.js is v22.13 or later. If it isn't, stop and tell me.",
      `3. Find which framework this project uses (${FRAMEWORKS}), whether it uses TypeScript, and the folder where its components live. If any of that is unclear, ask me.`,
      "4. Ask me which SVG files or folders to convert, then run npx @svgt/cli with --framework, --out and the options that match the project (add --js for a JavaScript project).",
      "5. Don't pass --force: existing files are skipped without a terminal. Tell me which files were skipped and ask before overwriting them.",
      "6. Report the components it wrote and any SVG that failed to parse.",
    ].join("\n"),
  mcp: (docsUrl) =>
    [
      "Add the svgt MCP server so you can turn SVG into components.",
      "",
      `1. Read ${docsUrl} for its tools and options, and follow it over what you remember about svgt.`,
      "2. Check that Node.js is v22.13 or later. If it isn't, stop and tell me.",
      "3. Add the server to the MCP client you run in, over STDIO with npx -y @svgt/mcp. If you don't know how to configure your client, ask me.",
      `4. Find which framework this project uses (${FRAMEWORKS}), whether it uses TypeScript, and the folder where its components live. If any of that is unclear, ask me.`,
      "5. To convert SVG files, call transform-svg-files with absolute paths and an outDir. Don't set force: tell me which files were skipped and ask before overwriting them.",
      "6. Report the components it wrote and any SVG that failed to parse.",
    ].join("\n"),
};

export const docsPrompt = (page: DocsPage, origin: string): string =>
  `${prompts[page](`${origin.replace(/\/$/, "")}/docs/${page}.md`)}\n`;
