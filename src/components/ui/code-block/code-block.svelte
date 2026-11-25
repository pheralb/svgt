<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  import { cn } from "@/utils/cn";
  import { highlight } from "@/utils/highlight";
  import { Textarea } from "@ui-sdk/svelte/textarea";

  interface Props extends HTMLAttributes<HTMLDivElement> {
    code: string;
    lang: string;
    readonly?: boolean;
    lineNumbers?: boolean;
    onValueChange?: (value: string) => void;
  }

  let {
    code = $bindable(),
    lang,
    readonly = true,
    lineNumbers = true,
    onValueChange,
    class: className,
    "aria-label": ariaLabel,
    ...rest
  }: Props = $props();

  const html = $derived(highlight(code, lang));
  const lines = $derived(code.split("\n").length);

  let scrollTop = $state(0);
  let scrollLeft = $state(0);
</script>

{#snippet highlighted()}
  {#if html}
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped by the highlighter -->
    {@html html}
  {:else}
    <pre><code>{code}</code></pre>
  {/if}
{/snippet}

{#snippet gutter()}
  {#each { length: lines }, index (index)}
    <div>{index + 1}</div>
  {/each}
{/snippet}

{#if readonly}
  <div
    role="region"
    aria-label={ariaLabel}
    class={cn(
      "min-h-0 overflow-auto font-mono text-[13px]/[21px]",
      "[&_pre]:text-neutral-800 dark:[&_pre]:text-neutral-200",
      className,
    )}
    {...rest}
  >
    <div class="flex w-max min-w-full py-3.5">
      {#if lineNumbers}
        <div
          aria-hidden="true"
          class="w-12 shrink-0 pr-4 text-right text-neutral-400 select-none"
        >
          {@render gutter()}
        </div>
      {/if}
      <div class={cn("pr-4", !lineNumbers && "pl-4")}>
        {@render highlighted()}
      </div>
    </div>
  </div>
{:else}
  <div
    class={cn(
      "relative flex min-h-0 font-mono text-[13px]/[21px]",
      "[&_pre]:text-neutral-800 dark:[&_pre]:text-neutral-200",
      className,
    )}
    {...rest}
  >
    {#if lineNumbers}
      <div
        aria-hidden="true"
        class="w-12 shrink-0 overflow-hidden py-3.5 pr-4 text-right text-neutral-400 select-none"
      >
        <div style:transform="translateY({-scrollTop}px)">
          {@render gutter()}
        </div>
      </div>
    {/if}
    <div class="relative min-w-0 flex-1">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          class={cn("w-max py-3.5 pr-4", !lineNumbers && "pl-4")}
          style:transform="translate({-scrollLeft}px, {-scrollTop}px)"
        >
          {@render highlighted()}
        </div>
      </div>
      <Textarea
        aria-label={ariaLabel}
        value={code}
        onValueChange={(value) => {
          code = value;
          onValueChange?.(value);
        }}
        onscroll={(event) => {
          scrollTop = event.currentTarget.scrollTop;
          scrollLeft = event.currentTarget.scrollLeft;
        }}
        wrap="off"
        spellcheck="false"
        autocomplete="off"
        autocapitalize="off"
        class={cn(
          "absolute inset-0 size-full resize-none overflow-auto bg-transparent py-3.5 pr-4 text-transparent outline-none",
          "caret-neutral-800 selection:bg-neutral-400/30 dark:caret-neutral-100",
          !lineNumbers && "pl-4",
        )}
      />
    </div>
  </div>
{/if}
