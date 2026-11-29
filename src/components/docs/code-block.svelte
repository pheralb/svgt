<script lang="ts">
  import type { Snippet } from "svelte";

  import { onDestroy, onMount } from "svelte";
  import { cn } from "@/utils/cn";
  import { highlight } from "@/utils/highlight";
  import {
    PACKAGE_MANAGERS,
    packageManager,
    toPackageManagerCommands,
    type PackageManager,
  } from "@/utils/package-manager.svelte";
  import { Button } from "@/components/ui/button";
  import * as Tabs from "@/components/ui/tabs";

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

  const install = $derived(
    code !== undefined && (lang === "bash" || lang === "sh")
      ? toPackageManagerCommands(code)
      : null,
  );

  const copyValue = $derived(
    install ? install[packageManager.current] : (code ?? ""),
  );

  let status = $state<"" | "copied" | "failed">("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const copy = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(copyValue);
      status = "copied";
    } catch {
      status = "failed";
    }
    timer = setTimeout(() => (status = ""), 2000);
  };

  let animated = $state(false);

  onMount(() => {
    if (!install) return;
    packageManager.restore();
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => (animated = true));
    });
    return () => cancelAnimationFrame(frame);
  });

  onDestroy(() => clearTimeout(timer));

  const escape = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const render = (command: string) =>
    highlight(command, lang ?? "bash") ??
    `<pre><code>${escape(command)}</code></pre>`;

  const iconClass =
    "col-start-1 row-start-1 size-3.5 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity";
</script>

{#snippet actions()}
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
        aria-label={install
          ? `Copy ${packageManager.current} command`
          : title
            ? `Copy code of ${title}`
            : "Copy code"}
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
{/snippet}

<div
  class="code-block not-prose"
  data-language={lang || undefined}
  data-animated={animated || undefined}
  {...rest}
>
  {#if install}
    <Tabs.Root
      bind:value={
        () => packageManager.current,
        (value: string | null) => {
          if (value) packageManager.current = value as PackageManager;
        }
      }
    >
      <Tabs.List
        aria-label="Package manager"
        class="code-block-title code-block-tabs relative h-auto w-full gap-1 rounded-none rounded-t-xl bg-transparent dark:bg-transparent"
      >
        {#each PACKAGE_MANAGERS as pm (pm)}
          <Tabs.Trigger
            value={pm}
            class="relative z-1 h-6 rounded-md px-2 font-mono text-xs font-normal text-(--code-block-muted) hover:text-(--code-block-text) data-selected:bg-transparent data-selected:text-(--code-block-text) data-selected:shadow-none dark:text-(--code-block-muted) dark:hover:text-(--code-block-text) dark:data-selected:bg-transparent dark:data-selected:text-(--code-block-text)"
          >
            {pm}
          </Tabs.Trigger>
        {/each}
        <Tabs.Indicator class="code-block-tabs-indicator" />
      </Tabs.List>
      <div class="code-block-body">
        {@render actions()}
        {#each PACKAGE_MANAGERS as pm (pm)}
          <Tabs.Content
            value={pm}
            class="code-block-panel rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400"
          >
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped by the highlighter -->
            {@html render(install[pm])}
          </Tabs.Content>
        {/each}
      </div>
    </Tabs.Root>
  {:else}
    {#if title}<div class="code-block-title">{title}</div>{/if}
    <div class="code-block-body">
      {@render actions()}
      {@render children?.()}
    </div>
  {/if}
  {#if caption}<div class="code-block-caption">{caption}</div>{/if}
</div>
