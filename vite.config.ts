import { defineConfig } from "vite";

import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import adapter from "@sveltejs/adapter-auto";
import { sveltekit } from "@sveltejs/kit/vite";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  optimizeDeps: {
    include: [
      "svelte/compiler",
      "@svgt/validator > @vue/compiler-sfc",
      "@svgt/validator > @astrojs/compiler",
    ],
    exclude: ["oxc-parser", "@oxc-parser/binding-wasm32-wasip1"],
  },
  ssr: {
    external: ["@vue/compiler-sfc", "@astrojs/compiler", "oxc-parser"],
  },
  plugins: [
    tailwindcss(),
    sveltekit({
      compilerOptions: {
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
      },
      adapter: adapter(),
    }),
  ],
});
