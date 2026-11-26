<script lang="ts">
  import type { DiagnosticCategory } from "@svgt/validator";

  import { FRAMEWORKS } from "svgt/frameworks";
  import { version as svgtVersion } from "svgt/package.json";

  import CircleIcon from "@lucide/svelte/icons/circle";
  import CircleXIcon from "@lucide/svelte/icons/circle-x";
  import TerminalIcon from "@lucide/svelte/icons/terminal";
  import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
  import LoaderCircleIcon from "@lucide/svelte/icons/loader-circle";

  import BottomPanel from "@/components/playground/bottom-panel.svelte";
  import {
    formatTime,
    getPlayground,
  } from "@/components/playground/playground.svelte";

  type Status = "error" | "checking" | "valid" | "invalid" | "idle";

  const LABELS: Record<Status, string> = {
    error: "Can't convert",
    checking: "Validating…",
    valid: "Valid",
    invalid: "Invalid",
    idle: "Not validated",
  };

  const CATEGORY_COLORS: Record<DiagnosticCategory, string> = {
    error: "text-red-600 dark:text-red-400",
    warning: "text-amber-700 dark:text-amber-400",
    suggestion: "text-sky-700 dark:text-sky-400",
    message: "text-neutral-600 dark:text-neutral-400",
  };

  const playground = getPlayground();
  const result = $derived(playground.result);
  const validated = $derived(playground.validated);

  const status: Status = $derived.by(() => {
    if (result.error) return "error";
    if (playground.checking) return "checking";
    if (validated) return validated.valid ? "valid" : "invalid";
    return "idle";
  });

  const label = $derived(LABELS[status]);

  const libraries = $derived([
    { name: "svgt", version: svgtVersion },
    ...playground.tools,
  ]);
</script>

<span class="sr-only" role="status">
  {status === "checking" ? "" : `Console: ${label}`}
</span>

<BottomPanel
  title="Console"
  icon={TerminalIcon}
  class="flex flex-col gap-3 pt-1 text-xs"
>
  {#snippet summary()}
    {#if status === "checking"}
      <LoaderCircleIcon
        class="size-3.5 shrink-0 animate-spin text-neutral-400 motion-reduce:animate-none"
        aria-hidden="true"
      />
    {:else if status === "valid"}
      <CircleCheckIcon
        class="size-3.5 shrink-0 text-green-700 dark:text-green-500"
        aria-hidden="true"
      />
    {:else if status === "idle"}
      <CircleIcon
        class="size-3.5 shrink-0 text-neutral-400"
        aria-hidden="true"
      />
    {:else}
      <CircleXIcon
        class="size-3.5 shrink-0 text-red-600 dark:text-red-400"
        aria-hidden="true"
      />
    {/if}
    <span class="truncate">{label}</span>
    {#if (status === "valid" || status === "invalid") && playground.validationTime !== null}
      <span class="font-mono">({formatTime(playground.validationTime)})</span>
    {/if}
  {/snippet}

  {#if result.error}
    <p class="font-mono whitespace-pre-wrap text-red-600 dark:text-red-400">
      {result.error}
    </p>
  {:else if validated?.diagnostics.length}
    <ul class="space-y-1 font-mono">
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
  {:else if status === "valid"}
    <p class="text-neutral-500 dark:text-neutral-400">
      No problems found by the {FRAMEWORKS[playground.framework].label} compiler.
    </p>
  {:else}
    <p class="text-neutral-500 dark:text-neutral-400">
      The output is checked as you type.
    </p>
  {/if}

  <dl
    aria-label="Versions"
    class="mt-auto flex flex-wrap gap-x-4 gap-y-1 font-mono text-neutral-600 dark:text-neutral-400"
  >
    {#each libraries as library (library.name)}
      <div class="flex gap-1.5">
        <dt class="text-neutral-800 dark:text-neutral-200">{library.name}</dt>
        <dd>{library.version}</dd>
      </div>
    {/each}
  </dl>
</BottomPanel>
