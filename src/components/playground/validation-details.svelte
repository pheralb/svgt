<script lang="ts">
  import type { DiagnosticCategory } from "@svgt/validator";

  import { FRAMEWORKS } from "svgt/frameworks";
  import { version as svgtVersion } from "svgt/package.json";

  import CircleXIcon from "@lucide/svelte/icons/circle-x";
  import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
  import LoaderCircleIcon from "@lucide/svelte/icons/loader-circle";

  import {
    formatTime,
    getPlayground,
  } from "@/components/playground/playground.svelte";
  import * as Collapsible from "@/components/ui/collapsible";

  const CATEGORY_COLORS: Record<DiagnosticCategory, string> = {
    error: "text-red-600",
    warning: "text-amber-700",
    suggestion: "text-sky-700",
    message: "text-neutral-600",
  };

  const playground = getPlayground();
  const result = $derived(playground.result);
  const validated = $derived(playground.validated);
</script>

<Collapsible.Root
  defaultOpen
  class="shrink-0 border-t border-neutral-200 bg-white"
>
  <Collapsible.Trigger
    class="group flex h-11 w-full items-center justify-between gap-2 pr-3 pl-4 text-sm outline-none hover:bg-neutral-50 focus-visible:bg-neutral-50"
  >
    <span class="flex items-center gap-2" aria-live="polite">
      {#if result.error}
        <CircleXIcon class="size-4 text-red-600" aria-hidden="true" />
        <span class="font-medium">Can't convert</span>
      {:else if playground.checking}
        <LoaderCircleIcon
          class="size-4 animate-spin text-neutral-400 motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span class="font-medium text-neutral-600">Validating…</span>
      {:else if validated}
        {#if validated.valid}
          <CircleCheckIcon class="size-4 text-green-700" aria-hidden="true" />
          <span class="font-medium">Valid</span>
        {:else}
          <CircleXIcon class="size-4 text-red-600" aria-hidden="true" />
          <span class="font-medium">Invalid</span>
        {/if}
        {#if playground.validationTime !== null}
          <span class="font-mono text-xs text-neutral-500">
            ({formatTime(playground.validationTime)})
          </span>
        {/if}
      {:else}
        <span class="font-medium text-neutral-600">Not validated</span>
      {/if}
    </span>
    <span class="flex items-center gap-1.5 text-xs text-neutral-500">
      Versions
      <ChevronDownIcon
        class="size-3.5 transition-transform group-data-open:rotate-180 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </span>
  </Collapsible.Trigger>
  <Collapsible.Content>
    <div class="flex flex-col gap-3 pr-4 pb-3.5 pl-10 text-xs">
      {#if validated?.diagnostics.length}
        <ul class="max-h-40 space-y-1 overflow-auto font-mono">
          {#each validated.diagnostics as diagnostic, index (index)}
            <li class={["flex gap-2", CATEGORY_COLORS[diagnostic.category]]}>
              {#if diagnostic.line !== undefined}
                <span class="shrink-0 opacity-70">
                  {diagnostic.line}:{diagnostic.column ?? 1}
                </span>
              {/if}
              {#if diagnostic.code}
                <span class="shrink-0 opacity-70">{diagnostic.code}</span>
              {/if}
              <span class="whitespace-pre-wrap">{diagnostic.message}</span>
            </li>
          {/each}
        </ul>
      {/if}
      <div class="flex flex-col">
        <p class="mb-1.5 text-neutral-500">
          {#if validated?.tools.length}
            Checked with the {FRAMEWORKS[playground.framework].label} compiler. Libraries
            used:
          {:else}
            Libraries used:
          {/if}
        </p>
        <dl class="font-mono">
          <div
            class="flex h-6.5 items-center justify-between gap-4 border-b border-dashed border-neutral-200"
          >
            <dt class="text-neutral-800">svgt</dt>
            <dd class="text-neutral-500">{svgtVersion}</dd>
          </div>
          {#each validated?.tools ?? [] as tool (tool.name)}
            <div
              class="flex h-6.5 items-center justify-between gap-4 border-b border-dashed border-neutral-200"
            >
              <dt class="text-neutral-800">{tool.name}</dt>
              <dd class="text-neutral-500">{tool.version}</dd>
            </div>
          {/each}
        </dl>
        {#if result.time !== undefined}
          <p class="mt-2 text-neutral-500">
            Converted in {formatTime(result.time)}
          </p>
        {/if}
      </div>
    </div>
  </Collapsible.Content>
</Collapsible.Root>
