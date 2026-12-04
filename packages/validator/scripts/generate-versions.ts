import { packageVersion, writeGenerated } from "./generator.ts";

/** Tool name (as shown in results) → the package it comes from. */
const TOOLS = {
  "oxc-parser": "oxc-parser",
  "svelte/compiler": "svelte",
  "@vue/compiler-sfc": "@vue/compiler-sfc",
  "@astrojs/compiler": "@astrojs/compiler",
  "@types/react": "@types/react",
  preact: "preact",
  "@solidjs/web": "@solidjs/web",
  "svelte/elements": "svelte",
};

const versions = Object.fromEntries(
  Object.entries(TOOLS).map(([tool, pkg]) => [tool, packageVersion(pkg)]),
);

writeGenerated(
  "versions.ts",
  "generate-versions.ts",
  "the installed packages",
  `/** Installed version of each tool used by the validator. */
export const TOOL_VERSIONS = ${JSON.stringify(versions, null, 2)} as const;

export type Tool = keyof typeof TOOL_VERSIONS;
`,
);

console.log(`versions: ${JSON.stringify(versions)}`);
