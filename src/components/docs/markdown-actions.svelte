<script lang="ts">
  import { onDestroy } from "svelte";

  import { cn } from "@/utils/cn";
  import { resolve } from "$app/paths";
  import { docsMarkdown, type DocsPage } from "@/utils/docs";

  import CopyIcon from "@lucide/svelte/icons/copy";
  import CheckCheckIcon from "@lucide/svelte/icons/check-check";
  import FileTextIcon from "@lucide/svelte/icons/file-text";

  import { buttonVariants } from "@/components/ui/button";
  import ExternalLink from "@/components/ui/external-link/external-link.svelte";
  import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";

  interface Props {
    page: DocsPage;
  }

  let { page }: Props = $props();

  let status = $state<"" | "copied" | "failed">("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const iconSize = 14;

  const copy = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(docsMarkdown[page]);
      status = "copied";
    } catch {
      status = "failed";
    }
    timer = setTimeout(() => (status = ""), 2000);
  };

  onDestroy(() => clearTimeout(timer));

  const action = cn(
    buttonVariants({ variant: "ghost" }),
    "px-2.5 justify-start",
  );
</script>

<div class="flex flex-col gap-1">
  <button type="button" onclick={copy} class={action} data-sound="copy">
    <span class="grid" aria-hidden="true">
      <CopyIcon
        class={cn(
          "col-start-1 row-start-1",
          status === "copied" && "opacity-0",
        )}
        size={iconSize}
      />
      <CheckCheckIcon
        class={cn(
          "col-start-1 row-start-1",
          status !== "copied" && "opacity-0",
        )}
        size={iconSize}
      />
    </span>
    <span>Copy Page</span>
  </button>
  <span class="sr-only" role="status">
    {status === "copied"
      ? "Page copied"
      : status === "failed"
        ? "Copy failed"
        : ""}
  </span>
  <ExternalLink
    href={resolve("/docs/[page].md", { page })}
    class={cn(action, "justify-between")}
  >
    <div class="flex items-center gap-2">
      <FileTextIcon aria-hidden="true" size={iconSize} />
      <span>View Markdown</span>
      <span class="sr-only">(opens in a new tab)</span>
    </div>
    <ArrowUpRightIcon aria-hidden="true" size={iconSize} />
  </ExternalLink>
</div>
