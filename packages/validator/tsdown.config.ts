import { defineConfig, type UserConfig } from "tsdown";

const config: UserConfig = defineConfig({
  entry: { index: "src/index.ts" },
  format: "esm",
  platform: "browser",
  dts: true,
  clean: true,
  deps: {
    neverBundle: [/\?url$/],
  },
});

export default config;
