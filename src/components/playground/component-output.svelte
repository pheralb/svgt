<script lang="ts">
  import { FRAMEWORKS, FRAMEWORK_IDS, type Framework } from "svgt/frameworks";

  import * as Tabs from "@/components/ui/tabs";
  import { CodeBlock } from "@/components/ui/code-block";

  import Console from "@/components/playground/console.svelte";
  import CopyButton from "@/components/playground/copy-button.svelte";
  import PanelHeader from "@/components/playground/panel-header.svelte";
  import SvgOutputOptions from "@/components/playground/svg-output-options/svg-output-options.svelte";
  import DownloadFile from "@/components/playground/download-file.svelte";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();
</script>

<Tabs.Root
  bind:value={
    () => playground.framework,
    (value: string | null) => {
      if (value) playground.framework = value as Framework;
    }
  }
  class="flex h-full min-w-0 flex-col"
>
  <PanelHeader
    class={[
      "items-end gap-x-2 gap-y-0 pt-1 pb-0 pl-2",
      "bg-neutral-200/50 dark:bg-neutral-900",
      "[--tab-bg:var(--color-neutral-100)] [--tab-border:var(--color-neutral-200)]",
      "dark:[--tab-bg:var(--color-neutral-900)] dark:[--tab-border:var(--color-neutral-800)]",
    ]}
  >
    <Tabs.List
      aria-label="Framework"
      class="-mb-px h-auto items-end gap-2 rounded-none bg-transparent p-0 px-3 dark:bg-transparent"
    >
      {#each FRAMEWORK_IDS as id (id)}
        <Tabs.Trigger
          value={id}
          class={[
            "relative h-10 rounded-none rounded-t-xl border border-b-0 border-transparent px-3.5 pb-1.25",
            "hover:bg-neutral-200/70 dark:hover:bg-neutral-800/50",
            "data-selected:z-10 data-selected:border-(--tab-border) data-selected:bg-(--tab-bg) data-selected:shadow-none data-selected:hover:bg-(--tab-bg)",
            "dark:data-selected:bg-(--tab-bg) dark:hover:data-selected:bg-(--tab-bg)",
            "focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-neutral-400",
            "before:pointer-events-none before:absolute before:bottom-0 before:-left-3 before:hidden before:size-3 data-selected:before:block",
            "before:bg-[radial-gradient(circle_at_0_0,transparent_10.75px,var(--tab-border)_11px,var(--tab-border)_11.75px,var(--tab-bg)_12px)]",
            "after:pointer-events-none after:absolute after:-right-3 after:bottom-0 after:hidden after:size-3 data-selected:after:block",
            "after:bg-[radial-gradient(circle_at_100%_0,transparent_10.75px,var(--tab-border)_11px,var(--tab-border)_11.75px,var(--tab-bg)_12px)]",
          ]}
        >
          {FRAMEWORKS[id].label}
        </Tabs.Trigger>
      {/each}
    </Tabs.List>
    <div class="-mt-1 -mb-px flex min-w-0 items-center gap-1.5 self-stretch">
      <SvgOutputOptions iconSize={16} />
      <DownloadFile
        iconSize={16}
        value={playground.result.code}
        filename={playground.filename}
      />
      <CopyButton iconSize={16} value={playground.result.code} />
    </div>
  </PanelHeader>

  {#each FRAMEWORK_IDS as id (id)}
    <Tabs.Content value={id} class="flex min-h-0 flex-1 flex-col outline-none">
      {#if playground.result.error}
        <p
          class="px-4 py-3.5 font-mono text-[13px]/[21px] whitespace-pre-wrap text-red-600"
        >
          {playground.result.error}
        </p>
      {:else}
        <CodeBlock
          aria-label="{FRAMEWORKS[id].label} component"
          lang={playground.outputLang}
          code={playground.result.code ?? ""}
          class="min-h-0 flex-1"
        />
      {/if}
    </Tabs.Content>
  {/each}

  <Console />
</Tabs.Root>
