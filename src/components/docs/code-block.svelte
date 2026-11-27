<script lang="ts">
  import type { Snippet } from "svelte";

  import { onDestroy } from "svelte";
  import { cn } from "@/utils/cn";
  import { Button } from "@/components/ui/button";

  import CopyIcon from "@lucide/svelte/icons/copy";
  import CheckIcon from "@lucide/svelte/icons/check";

  interface Props {
    children?: Snippet;
    code?: string;
    lang?: string;
    title?: string;
    caption?: string;
    nocopy?: boolean | string;
    [prop: string]: unknown;
  }

  let { children, code, lang, title, caption, nocopy, ...rest }: Props =
    $props();

  let status = $state<"" | "copied" | "failed">("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const copy = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code ?? "");
      status = "copied";
    } catch {
      // No clipboard outside a secure context, or the reader refused it
      status = "failed";
    }
    timer = setTimeout(() => (status = ""), 2000);
  };

  onDestroy(() => clearTimeout(timer));

  const iconClass =
    "col-start-1 row-start-1 size-3.5 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity";
</script>

<div class="code-block not-prose" data-language={lang || undefined} {...rest}>
  {#if title}<div class="code-block-title">{title}</div>{/if}
  <div class="code-block-body">
    {#if !nocopy && code !== undefined}
      <div class="code-block-actions" data-status={status || undefined}>
        <span class="sr-only" role="status">
          {status === "copied"
            ? "Copied"
            : status === "failed"
              ? "Copy failed"
              : ""}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          class="size-7 rounded-md"
          aria-label={title ? `Copy code of ${title}` : "Copy code"}
          pendingAnnouncement=""
          onclick={copy}
        >
          <span class="grid" aria-hidden="true">
            <CopyIcon
              class={cn(iconClass, status === "copied" && "scale-75 opacity-0")}
            />
            <CheckIcon
              class={cn(iconClass, status !== "copied" && "scale-75 opacity-0")}
            />
          </span>
        </Button>
      </div>
    {/if}
    {@render children?.()}
  </div>
  {#if caption}<div class="code-block-caption">{caption}</div>{/if}
</div>
