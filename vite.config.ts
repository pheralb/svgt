import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// App Plugins
import tailwindcss from "@tailwindcss/vite";
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";

// Markdown Plugins
import { mdsvex } from "mdsvex";
import { toc } from "@mdsvex/plugin-toc";
import { anchors } from "@mdsvex/plugin-anchors";
import { code_blocks } from "@mdsvex/plugin-code-blocks";
import { external_links } from "@mdsvex/plugin-external-links";

// Highlight
import { highlight } from "./src/utils/highlight.ts";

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
    mdsvex({
      extensions: [".svx", ".md"],
      heading_ids: true,
      highlight: (code, { lang, inline }) =>
        inline || !lang ? null : highlight(code, lang),
      plugins: [
        code_blocks({ css: false }),
        anchors(),
        toc(),
        external_links(),
      ],
      components: ["./src/components/docs/markdown.ts"],
    }),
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
