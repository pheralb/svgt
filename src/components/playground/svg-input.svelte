<script lang="ts">
  import { cn } from "@/utils/cn";
  import { svgPreview } from "@/utils/svg-preview";
  import { Input } from "@/components/ui/input";
  import { Button } from "@/components/ui/button";
  import * as Tooltip from "@/components/ui/tooltip";
  import { Separator } from "@/components/ui/separator";
  import { CodeBlock } from "@/components/ui/code-block";

  import XIcon from "@lucide/svelte/icons/x";
  import EraserIcon from "@lucide/svelte/icons/eraser";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import FileUpIcon from "@lucide/svelte/icons/file-up";
  import GitCompareArrowsIcon from "@lucide/svelte/icons/git-compare-arrows";

  import ImportFromSvgl from "@/components/playground/import-from-svgl.svelte";
  import PanelHeader from "@/components/playground/panel-header.svelte";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();

  let dragDepth = $state(0);
  let error = $state<string | null>(null);
  let fileInput = $state<HTMLInputElement>();

  const dragging = $derived(dragDepth > 0);

  const showOptimized = $derived(
    playground.optimize && playground.showOptimized,
  );
  const compareLabel = $derived(
    showOptimized ? "Show original SVG" : "Show optimized SVG",
  );

  const hasFiles = (event: DragEvent) =>
    event.dataTransfer?.types.includes("Files") ?? false;

  const load = (file: File | undefined) => {
    if (!file) return;
    playground
      .loadFile(file)
      .then((message) => (error = message))
      .catch(() => (error = `"${file.name}" could not be read.`));
  };

  const ondragenter = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth += 1;
  };

  const ondragover = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer!.dropEffect = "copy";
  };

  const ondragleave = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    dragDepth = Math.max(0, dragDepth - 1);
  };

  const ondrop = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth = 0;
    load(event.dataTransfer?.files[0]);
  };

  const preventNavigation = (event: DragEvent) => {
    if (hasFiles(event)) event.preventDefault();
  };

  const onWindowDrop = (event: DragEvent) => {
    preventNavigation(event);
    dragDepth = 0;
  };
</script>

{#snippet thumbnail(svg: string, alt: string, label: string)}
  {@const light = svgPreview(svg, "light")}
  {@const dark = svgPreview(svg, "dark")}
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet render({ props })}
        <span {...props}>
          <img src={light.src} {alt} class="size-8 p-1 dark:hidden" />
          <img
            src={dark.src}
            {alt}
            class={cn("hidden size-8 p-1 dark:block", dark.invert && "invert")}
          />
        </span>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content>{label}</Tooltip.Content>
  </Tooltip.Root>
{/snippet}

<svelte:window
  ondragover={preventNavigation}
  ondrop={onWindowDrop}
  ondragend={() => (dragDepth = 0)}
/>

<section
  aria-label="SVG input"
  class="relative flex h-full min-w-0 flex-col"
  {ondragenter}
  {ondragover}
  {ondragleave}
  {ondrop}
>
  <PanelHeader class="pl-2">
    <div class="flex min-w-0 items-center gap-1">
      <input
        bind:this={fileInput}
        type="file"
        accept=".svg,image/svg+xml"
        class="sr-only"
        tabindex="-1"
        aria-hidden="true"
        onchange={(event) => {
          const input = event.currentTarget;
          load(input.files?.[0]);
          input.value = "";
        }}
      />
      {#if playground.optimize}
        <Tooltip.Root>
          <Tooltip.Trigger>
            {#snippet render({ props })}
              <Button
                {...props}
                variant="ghost"
                size="icon-sm"
                aria-label="Show optimized SVG"
                aria-pressed={showOptimized}
                class={cn(
                  showOptimized &&
                    "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100",
                )}
                onclick={() => (playground.showOptimized = !showOptimized)}
              >
                <GitCompareArrowsIcon aria-hidden="true" size={16} />
              </Button>
            {/snippet}
          </Tooltip.Trigger>
          <Tooltip.Content>{compareLabel}</Tooltip.Content>
        </Tooltip.Root>
      {/if}
      <Tooltip.Root>
        <Tooltip.Trigger>
          {#snippet render({ props })}
            <Button
              {...props}
              variant="ghost"
              size="icon-sm"
              aria-label="Open SVG file"
              onclick={() => fileInput?.click()}
            >
              <FileUpIcon aria-hidden="true" size={16} />
            </Button>
          {/snippet}
        </Tooltip.Trigger>
        <Tooltip.Content>Open SVG file</Tooltip.Content>
      </Tooltip.Root>
      <ImportFromSvgl />
      <Tooltip.Root>
        <Tooltip.Trigger>
          {#snippet render({ props })}
            <Button
              {...props}
              variant="ghost"
              size="icon-sm"
              aria-label="Clear all"
              disabled={!playground.svgInput && !playground.nameInput}
              onclick={() => {
                error = null;
                playground.clear();
              }}
            >
              <EraserIcon aria-hidden="true" size={16} />
            </Button>
          {/snippet}
        </Tooltip.Trigger>
        <Tooltip.Content>Clear all</Tooltip.Content>
      </Tooltip.Root>
      <Separator orientation="vertical" class="mx-1 my-2" />
      <label for="component-name" class="sr-only">Component name</label>
      <Tooltip.Root>
        <Tooltip.Trigger
          onblur={() => playground.name.flush(playground.nameInput)}
          onkeydown={(event: KeyboardEvent) => {
            if (event.key === "Enter")
              playground.name.flush(playground.nameInput);
          }}
        >
          {#snippet render({ props })}
            <Input
              {...props}
              type="text"
              id="component-name"
              value={playground.nameInput}
              onValueChange={(value: string) => playground.setName(value)}
              placeholder="SvgIcon"
              spellcheck="false"
              autocomplete="off"
              enterkeyhint="done"
              class={cn(
                "field-sizing-content max-w-full min-w-[10ch] px-2 font-mono text-sm tracking-tight",
                "border-transparent bg-transparent shadow-none dark:border-transparent dark:bg-transparent",
                "hover:bg-neutral-950/5 dark:hover:bg-neutral-800/60",
                "focus-visible:bg-white dark:focus-visible:bg-white/4.5",
              )}
            />
          {/snippet}
        </Tooltip.Trigger>
        <Tooltip.Content>Component name</Tooltip.Content>
      </Tooltip.Root>
    </div>
    <div class="flex shrink-0 items-center gap-0.5">
      {@render thumbnail(
        playground.svg.current,
        "Original preview",
        "Before: original SVG",
      )}
      {#if playground.optimizedSvg !== null}
        <ChevronRightIcon
          aria-hidden="true"
          size={14}
          class="text-neutral-400 dark:text-neutral-500"
        />
        {@render thumbnail(
          playground.optimizedSvg,
          "Optimized preview",
          "After: optimized with SVGO",
        )}
      {/if}
    </div>
  </PanelHeader>

  {#if error}
    <div
      role="alert"
      class={cn(
        "flex shrink-0 items-center justify-between gap-2 py-1 pr-3 pl-4 text-sm",
        "border-b border-red-200 bg-red-50 text-red-700",
        "dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
      )}
    >
      <p class="min-w-0 truncate" title={error}>{error}</p>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Dismiss"
        class="text-red-700 hover:bg-red-100 hover:text-red-900 dark:text-red-300 dark:hover:bg-red-900/40 dark:hover:text-red-100"
        onclick={() => (error = null)}
      >
        <XIcon aria-hidden="true" size={14} />
      </Button>
    </div>
  {/if}

  {#if showOptimized}
    <CodeBlock
      aria-label="Optimized SVG"
      lang="svg"
      code={playground.optimizedSvg ?? ""}
      class="min-h-0 flex-1"
    />
  {:else}
    <CodeBlock
      aria-label="SVG source"
      lang="svg"
      readonly={false}
      code={playground.svgInput}
      onValueChange={(value: string) => {
        error = null;
        playground.setSvg(value);
      }}
      class="min-h-0 flex-1"
    />
  {/if}

  <div
    aria-hidden="true"
    class={cn(
      "pointer-events-none absolute inset-2 z-20 flex flex-col items-center justify-center gap-2 rounded-xl",
      "border border-dashed border-neutral-400 bg-neutral-100 text-neutral-700 backdrop-blur-sm",
      "dark:border-neutral-500 dark:bg-neutral-900 dark:text-neutral-200",
      "transition-opacity duration-150 ease-out motion-reduce:transition-none",
      dragging ? "opacity-100" : "opacity-0",
    )}
  >
    <FileUpIcon class="size-6" aria-hidden="true" />
    <p class="text-sm font-medium">Drop your SVG to convert it</p>
    <p class="text-xs text-neutral-500 dark:text-neutral-400">
      The component is named after the file
    </p>
  </div>
</section>
