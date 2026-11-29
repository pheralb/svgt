// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { DocsPage } from "@/utils/docs";
import type { TocHeading } from "@mdsvex/plugin-toc";
import type { PlaygroundState } from "@/components/playground/persisted";

declare global {
  namespace App {
    // interface Error {}
    interface Locals {
      playground: PlaygroundState;
    }
    interface PageData {
      headings?: TocHeading[];
      docsPage?: DocsPage;
    }
    // interface PageState {}
    // interface Platform {}
  }
}

export {};
