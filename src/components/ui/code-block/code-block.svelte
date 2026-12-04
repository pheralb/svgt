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

  const shown = $derived(readonly ? code.replace(/\n$/, "") : code);
  const html = $derived(highlight(shown, lang));
  const lines = $derived(shown.split("\n"));
  const wrap = "whitespace-pre-wrap wrap-anywhere";
  const codeInset = $derived(lineNumbers ? "left-12" : "left-4");
</script>

<div
  role={readonly ? "region" : undefined}
  aria-label={readonly ? ariaLabel : undefined}
  class={cn(
    "min-h-0 overflow-x-hidden overflow-y-auto font-mono text-[13px]/[21px]",
    "[&_pre]:text-neutral-800 dark:[&_pre]:text-neutral-200",
    "[&_pre]:wrap-anywhere [&_pre]:whitespace-pre-wrap",
    className,
  )}
  {...rest}
>
  <div class="relative min-h-full py-3.5">
    <div
      aria-hidden="true"
      class={cn(
        "grid select-none",
        lineNumbers ? "grid-cols-[3rem_1fr]" : "grid-cols-1 pl-4",
      )}
    >
      {#each lines as line, index (index)}
        {#if lineNumbers}
          <div class="pr-4 text-right text-neutral-500">{index + 1}</div>
        {/if}
        <div class={cn("invisible min-w-0 pr-4", wrap)}>{line || " "}</div>
      {/each}
    </div>

    <div
      aria-hidden={readonly ? undefined : "true"}
      class={cn(
        "absolute top-3.5 right-4",
        codeInset,
        !readonly && "pointer-events-none",
      )}
    >
      {#if html}
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped by the highlighter -->
        {@html html}
      {:else}
        <pre><code>{shown}</code></pre>
      {/if}
    </div>

    {#if !readonly}
      <Textarea
        aria-label={ariaLabel}
        value={code}
        onValueChange={(value) => {
          code = value;
          onValueChange?.(value);
        }}
        spellcheck="false"
        autocomplete="off"
        autocapitalize="off"
        class={cn(
          "absolute inset-y-0 right-0 resize-none overflow-hidden bg-transparent py-3.5 pr-4 text-transparent outline-none",
          "caret-neutral-800 selection:bg-neutral-400/30 dark:caret-neutral-100",
          wrap,
          codeInset,
        )}
      />
    {/if}
  </div>
</div>
