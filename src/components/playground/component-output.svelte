<script lang="ts">
  import {
    FRAMEWORKS,
    FRAMEWORK_IDS,
    type Framework,
  } from "@svgt/core/frameworks";

  import * as Tabs from "@/components/ui/tabs";
  import * as ScrollArea from "@/components/ui/scroll-area";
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
      "flex-nowrap gap-x-2 gap-y-0 pl-2",
      "bg-neutral-200/50 dark:bg-neutral-900",
      "[--tab-bg:var(--color-neutral-100)] [--tab-border:var(--color-neutral-200)]",
      "dark:[--tab-bg:var(--color-neutral-900)] dark:[--tab-border:var(--color-neutral-800)]",
      "items-center py-1.5",
      "md:items-end md:pt-1 md:pb-0",
    ]}
  >
    <ScrollArea.Root type="hover" class="flex min-w-0 md:-mb-px">
      <ScrollArea.Viewport>
        {#snippet render({ props })}
          <Tabs.List
            {...props}
            aria-label="Framework"
            class={[
              "h-auto min-w-0 items-center gap-1 rounded-none bg-transparent p-0 dark:bg-transparent",
              "md:items-end md:gap-2 md:px-3",
              "scrollbar-none scroll-fade-x overscroll-x-contain",
            ]}
          >
            {#each FRAMEWORK_IDS as id (id)}
              <Tabs.Trigger
                value={id}
                class={[
                  "relative border border-transparent",
                  "hover:bg-neutral-200/70 dark:hover:bg-neutral-800/50",
                  "data-selected:z-10 data-selected:border-(--tab-border) data-selected:bg-(--tab-bg) data-selected:shadow-none data-selected:hover:bg-(--tab-bg)",
                  "dark:data-selected:bg-(--tab-bg) dark:hover:data-selected:bg-(--tab-bg)",
                  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-neutral-400",
                  "h-8 rounded-lg px-3",
                  "md:h-10 md:rounded-none md:rounded-t-xl md:border-b-0 md:px-3.5 md:pb-1.25",
                  "md:before:pointer-events-none md:before:absolute md:before:bottom-0 md:before:-left-3 md:before:hidden md:before:size-3 md:data-selected:before:block",
                  "md:before:bg-[radial-gradient(circle_at_0_0,transparent_10.75px,var(--tab-border)_11px,var(--tab-border)_11.75px,var(--tab-bg)_12px)]",
                  "md:after:pointer-events-none md:after:absolute md:after:-right-3 md:after:bottom-0 md:after:hidden md:after:size-3 md:data-selected:after:block",
                  "md:after:bg-[radial-gradient(circle_at_100%_0,transparent_10.75px,var(--tab-border)_11px,var(--tab-border)_11.75px,var(--tab-bg)_12px)]",
                ]}
              >
                {FRAMEWORKS[id].label}
              </Tabs.Trigger>
            {/each}
          </Tabs.List>
        {/snippet}
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        orientation="horizontal"
        class="max-md:translate-y-1"
      />
    </ScrollArea.Root>
    <div
      class="flex shrink-0 items-center gap-1.5 md:-mt-1 md:-mb-px md:self-stretch"
    >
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
          class="min-h-0 flex-1 scroll-fade-y"
        />
      {/if}
    </Tabs.Content>
  {/each}

  <Console />
</Tabs.Root>
