// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { TocHeading } from "@mdsvex/plugin-toc";
import type { DocsPage } from "@/utils/docs";

declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    interface PageData {
      /** Headings of a docs page, for the ToC in src/routes/docs/+layout.svelte */
      headings?: TocHeading[];
      /** Which docs page this is, for the Markdown actions in the docs layout */
      docsPage?: DocsPage;
    }
    // interface PageState {}
    // interface Platform {}
  }
}

export {};
