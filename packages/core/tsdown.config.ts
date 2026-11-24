import { defineConfig, type UserConfig } from "tsdown";

const config: UserConfig[] = defineConfig([
  {
    entry: {
      index: "src/index.ts",
      frameworks: "src/frameworks/index.ts",
      react: "src/frameworks/react.ts",
      svelte: "src/frameworks/svelte.ts",
      vue: "src/frameworks/vue.ts",
      angular: "src/frameworks/angular.ts",
      astro: "src/frameworks/astro.ts",
      "web-components": "src/frameworks/web-components.ts",
    },
    format: "esm",
    platform: "neutral",
    dts: true,
    clean: true,
    minify: true,
  },
  {
    entry: { cli: "src/cli.ts" },
    format: "esm",
    platform: "node",
    fixedExtension: false,
    dts: false,
    clean: false,
    minify: true,
  },
]);

export default config;
