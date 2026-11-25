<script lang="ts">
  import Toc from "@mdsvex/plugin-toc/Toc.svelte";

  import Readme, { plugin_data } from "../../../packages/core/README.md";
</script>

<svelte:head>
  <title>Docs · svgt</title>
</svelte:head>

<div class="flex min-h-full flex-col md:flex-row">
  <aside
    class="shrink-0 border-neutral-200 px-4 py-7 text-[13px]/5 max-md:border-b md:sticky md:top-0 md:h-dvh md:w-60 md:overflow-auto md:border-r"
  >
    <Toc
      headings={plugin_data?.toc?.headings ?? []}
      min_depth={2}
      max_depth={3}
      class="[&_a]:block [&_a]:rounded-md [&_a]:px-2.5 [&_a]:py-1.5 [&_a]:text-neutral-600 [&_a]:transition-colors [&_a:focus-visible]:ring-3 [&_a:focus-visible]:ring-neutral-400/50 [&_a:focus-visible]:outline-none [&_a:hover]:bg-neutral-100 [&_a:hover]:text-neutral-950 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-0.5 [&_ul_ul]:mt-0.5 [&_ul_ul]:pl-3"
    >
      {#snippet label()}
        <span class="mb-3 block px-2.5 text-xs font-medium text-neutral-500">
          On this page
        </span>
      {/snippet}
    </Toc>
  </aside>

  <article
    class="mx-auto prose w-full max-w-3xl min-w-0 px-6 py-12 prose-neutral md:px-8 prose-headings:scroll-mt-6 prose-headings:tracking-tight prose-pre:rounded-xl prose-pre:border prose-pre:border-neutral-200 prose-pre:bg-neutral-50 prose-pre:px-4 prose-pre:py-3.5 prose-pre:text-[13px]/[21px]"
  >
    <Readme />
  </article>
</div>
