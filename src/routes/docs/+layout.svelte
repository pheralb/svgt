<script lang="ts">
  import type { LayoutProps } from "./$types";

  import { page } from "$app/state";
  import { cn } from "@/utils/cn";
  import Toc from "@/components/docs/toc.svelte";
  import MarkdownActions from "@/components/docs/markdown-actions.svelte";

  import * as Sheet from "@/components/ui/sheet";
  import * as ScrollArea from "@/components/ui/scroll-area";
  import { Button } from "@/components/ui/button";
  import TableOfContentsIcon from "@lucide/svelte/icons/table-of-contents";

  let { children }: LayoutProps = $props();

  const headings = $derived(page.data.headings ?? []);
  const docsPage = $derived(page.data.docsPage);

  let sheetOpen = $state(false);
  let pendingHeading: string | undefined;

  const onSheetNavigate = (id: string, event: MouseEvent) => {
    event.preventDefault();
    pendingHeading = id;
    sheetOpen = false;
  };

  const onSheetOpenChangeComplete = (open: boolean) => {
    if (open || !pendingHeading) return;
    const id = pendingHeading;
    pendingHeading = undefined;
    if (location.hash === `#${id}`) {
      document.getElementById(id)?.scrollIntoView();
    } else {
      location.hash = id;
    }
  };

  const surface = "border-neutral-200 dark:border-neutral-800";
</script>

{#snippet sidebar(onnavigate?: (id: string, event: MouseEvent) => void)}
  <ScrollArea.Root type="hover" class="relative -m-1 flex min-h-0 flex-1">
    <ScrollArea.Viewport
      class="scrollbar-none min-h-0 flex-1 scroll-fade-y overscroll-contain p-1"
    >
      <Toc {headings} {onnavigate} />
    </ScrollArea.Viewport>
    <ScrollArea.Scrollbar orientation="vertical" class="-mr-2" />
  </ScrollArea.Root>
  {#if docsPage}
    <div class={cn("mt-3 border-t pt-3", surface)}>
      <MarkdownActions page={docsPage} />
    </div>
  {/if}
{/snippet}

<div class="flex min-h-full flex-col md:flex-row">
  <header
    class={cn(
      "sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between border-b pr-2 pl-4 md:hidden short:static",
      "bg-neutral-100/90 backdrop-blur-sm dark:bg-neutral-900/90",
      surface,
    )}
  >
    <h2 class="font-serif text-xl text-neutral-950 dark:text-neutral-50">
      Docs
    </h2>
    <Sheet.Root
      side="right"
      preventEdgeSwipe
      bind:open={sheetOpen}
      onOpenChangeComplete={onSheetOpenChangeComplete}
    >
      <Sheet.Trigger>
        {#snippet render({ props })}
          <Button {...props} variant="ghost" size="sm" class="gap-2 px-2.5">
            <TableOfContentsIcon aria-hidden="true" size={16} />
            On this page
          </Button>
        {/snippet}
      </Sheet.Trigger>
      <Sheet.Backdrop />
      <Sheet.Content initialFocus="content">
        <Sheet.Header>
          <Sheet.Title class="font-serif text-xl font-normal">Docs</Sheet.Title>
        </Sheet.Header>
        <div class="flex min-h-0 flex-1 flex-col px-3 pt-4 pb-3">
          {@render sidebar(onSheetNavigate)}
        </div>
      </Sheet.Content>
    </Sheet.Root>
  </header>

  <aside
    class={cn(
      "sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r px-4 pt-7 pb-3 md:flex",
      surface,
    )}
  >
    <h2
      class="mb-4 px-2.5 font-serif text-2xl text-neutral-950 dark:text-neutral-50"
    >
      Docs
    </h2>
    {@render sidebar()}
  </aside>

  <div class="flex min-w-0 flex-1 justify-center">
    <article
      class="prose w-full max-w-3xl min-w-0 px-5 py-8 prose-neutral sm:px-6 md:px-8 md:py-12 dark:prose-invert"
    >
      {@render children()}
    </article>
  </div>

  <div aria-hidden="true" class="hidden w-60 shrink-0 xl:block"></div>
</div>
