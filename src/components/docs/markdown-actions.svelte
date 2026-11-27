<script lang="ts">
  import { onDestroy } from "svelte";

  import { cn } from "@/utils/cn";
  import { resolve } from "$app/paths";
  import { page as appPage } from "$app/state";
  import { docsMarkdown, type DocsPage } from "@/utils/docs";
  import { docsPrompt } from "@/utils/prompt";

  import CopyIcon from "@lucide/svelte/icons/copy";
  import CheckCheckIcon from "@lucide/svelte/icons/check-check";
  import FileTextIcon from "@lucide/svelte/icons/file-text";
  import BotIcon from "@lucide/svelte/icons/bot";

  import { buttonVariants } from "@/components/ui/button";
  import ExternalLink from "@/components/ui/external-link/external-link.svelte";
  import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";

  interface Props {
    page: DocsPage;
  }

  let { page }: Props = $props();

  type CopyKind = "page" | "prompt";

  let copied = $state<CopyKind | undefined>();
  let failed = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const iconSize = 14;

  const sources: Record<CopyKind, () => string> = {
    page: () => docsMarkdown[page],
    prompt: () => docsPrompt(page, appPage.url.origin),
  };

  const copy = async (kind: CopyKind) => {
    clearTimeout(timer);
    copied = undefined;
    failed = false;
    try {
      await navigator.clipboard.writeText(sources[kind]());
      copied = kind;
    } catch {
      failed = true;
    }
    timer = setTimeout(() => {
      copied = undefined;
      failed = false;
    }, 2000);
  };

  onDestroy(() => clearTimeout(timer));

  const action = cn(
    buttonVariants({ variant: "ghost" }),
    "px-2.5 justify-start",
  );
</script>

{#snippet copyButton(kind: CopyKind, label: string, Icon: typeof CopyIcon)}
  <button
    type="button"
    onclick={() => copy(kind)}
    class={action}
    data-sound="copy"
  >
    <span class="grid" aria-hidden="true">
      <Icon
        class={cn("col-start-1 row-start-1", copied === kind && "opacity-0")}
        size={iconSize}
      />
      <CheckCheckIcon
        class={cn("col-start-1 row-start-1", copied !== kind && "opacity-0")}
        size={iconSize}
      />
    </span>
    <span>{label}</span>
  </button>
{/snippet}

<div class="flex flex-col gap-1">
  {@render copyButton("page", "Copy Page", CopyIcon)}
  {@render copyButton("prompt", "Copy Prompt", BotIcon)}
  <span class="sr-only" role="status">
    {copied === "page"
      ? "Page copied"
      : copied === "prompt"
        ? "Prompt copied"
        : failed
          ? "Copy failed"
          : ""}
  </span>
  <ExternalLink
    href={resolve("/docs/[page].md", { page })}
    class={cn(action, "justify-between")}
  >
    <div class="flex items-center gap-2">
      <FileTextIcon aria-hidden="true" size={iconSize} />
      <span>View as Markdown</span>
      <span class="sr-only">(opens in a new tab)</span>
    </div>
    <ArrowUpRightIcon aria-hidden="true" size={iconSize} />
  </ExternalLink>
</div>
