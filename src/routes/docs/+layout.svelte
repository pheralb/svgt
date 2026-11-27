<script lang="ts">
  import type { LayoutProps } from "./$types";

  import { page } from "$app/state";
  import Toc from "@/components/docs/toc.svelte";
  import MarkdownActions from "@/components/docs/markdown-actions.svelte";

  let { children }: LayoutProps = $props();

  const headings = $derived(page.data.headings ?? []);
  const docsPage = $derived(page.data.docsPage);
</script>

<div class="flex min-h-full flex-col md:flex-row">
  <aside
    class="flex shrink-0 flex-col border-neutral-200 px-4 pt-7 pb-3 max-md:border-b md:sticky md:top-0 md:h-dvh md:w-60 md:overflow-auto md:border-r dark:border-neutral-800"
  >
    <h2
      class="mb-4 px-2.5 font-serif text-2xl text-neutral-950 dark:text-neutral-50"
    >
      Docs
    </h2>
    <Toc {headings} />
    {#if docsPage}
      <div
        class="mt-auto border-t border-neutral-200 pt-3 max-md:mt-6 md:pt-13 dark:border-neutral-800"
      >
        <MarkdownActions page={docsPage} />
      </div>
    {/if}
  </aside>

  <div class="flex min-w-0 flex-1 justify-center">
    <article
      class="prose w-full max-w-3xl min-w-0 px-6 py-12 prose-neutral md:px-8 dark:prose-invert"
    >
      {@render children()}
    </article>
  </div>

  <div aria-hidden="true" class="hidden w-60 shrink-0 xl:block"></div>
</div>
