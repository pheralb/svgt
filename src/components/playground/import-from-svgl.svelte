<script lang="ts">
  import { mode } from "mode-watcher";

  import { cn } from "@/utils/cn";
  import {
    fetchSvg,
    getSvgs,
    routeFor,
    type IndexedSvglItem,
  } from "@/utils/svgl";
  import { Input } from "@/components/ui/input";
  import { Button } from "@/components/ui/button";
  import * as Dialog from "@/components/ui/dialog";
  import * as Tooltip from "@/components/ui/tooltip";
  import { ExternalLink } from "@/components/ui/external-link";

  import XIcon from "@lucide/svelte/icons/x";
  import SearchIcon from "@lucide/svelte/icons/search";
  import ShapesIcon from "@lucide/svelte/icons/shapes";
  import SearchXIcon from "@lucide/svelte/icons/search-x";
  import RefreshCwIcon from "@lucide/svelte/icons/refresh-cw";
  import LoaderCircleIcon from "@lucide/svelte/icons/loader-circle";

  import { getPlayground } from "@/components/playground/playground.svelte";

  const PAGE_SIZE = 48;

  const playground = getPlayground();

  let open = $state(false);
  let query = $state("");
  let visible = $state(PAGE_SIZE);
  let scroller = $state<HTMLElement>();

  let items = $state.raw<IndexedSvglItem[] | null>(null);
  let loadError = $state<string | null>(null);
  let importError = $state<string | null>(null);
  let pendingId = $state<number | null>(null);

  let controller: AbortController | null = null;

  const theme = $derived(mode.current === "dark" ? "dark" : "light");

  const results = $derived.by(() => {
    if (!items) return [];
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return items;
    return items.filter((item) =>
      terms.every((term) => item.search.includes(term)),
    );
  });

  const shown = $derived(results.slice(0, visible));
  const hasMore = $derived(shown.length < results.length);

  const load = () => {
    if (items) return;
    loadError = null;
    getSvgs()
      .then((value) => (items = value))
      .catch(() => (loadError = "Could not load the svgl catalog."));
  };

  const show = () => {
    open = true;
    load();
  };

  const search = (value: string) => {
    query = value;
    visible = PAGE_SIZE;
    scroller?.scrollTo({ top: 0 });
  };

  const cancelImport = () => {
    controller?.abort();
    controller = null;
    pendingId = null;
  };

  const importSvg = async (item: IndexedSvglItem) => {
    if (pendingId === item.id) return;
    cancelImport();
    importError = null;
    pendingId = item.id;
    const current = (controller = new AbortController());
    try {
      const svg = await fetchSvg(routeFor(item.route, theme), current.signal);
      if (current.signal.aborted) return;
      playground.loadSvg(svg, item.title);
      open = false;
    } catch (error) {
      if (current.signal.aborted) return;
      importError =
        error instanceof Error && error.name === "AbortError"
          ? null
          : `"${item.title}" could not be imported.`;
    } finally {
      if (controller === current) {
        controller = null;
        pendingId = null;
      }
    }
  };

  // Re-created whenever `shown.length` changes, so a sentinel that is still
  // in view after a page loads (tall screens) triggers the next page too.
  const sentinel = (node: HTMLElement) => {
    void shown.length;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) visible += PAGE_SIZE;
      },
      { root: scroller, rootMargin: "0px 0px 240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  };
</script>

<Tooltip.Root>
  <Tooltip.Trigger>
    {#snippet render({ props })}
      <Button
        {...props}
        variant="ghost"
        size="icon-sm"
        aria-label="Import from svgl"
        aria-haspopup="dialog"
        onclick={show}
      >
        <ShapesIcon aria-hidden="true" size={16} />
      </Button>
    {/snippet}
  </Tooltip.Trigger>
  <Tooltip.Content>Import from svgl</Tooltip.Content>
</Tooltip.Root>

<Dialog.Root
  bind:open
  onOpenChange={(next) => {
    if (!next) {
      cancelImport();
      importError = null;
    }
  }}
>
  <Dialog.Backdrop />
  <Dialog.Content
    initialFocus="#svgl-search"
    class="gap-0 overflow-hidden p-0 sm:max-w-xl"
  >
    <header
      class="flex h-12 shrink-0 items-center gap-2 border-b border-neutral-200 pr-3.5 pl-5 dark:border-neutral-800"
    >
      <Dialog.Title class="text-[0.8rem]">Import from svgl</Dialog.Title>
      <div class="ml-auto flex items-center gap-0.5">
        <Dialog.Close aria-label="Close">
          {#snippet render({ props })}
            <Button {...props} variant="ghost" size="icon-sm">
              <XIcon aria-hidden="true" size={16} />
            </Button>
          {/snippet}
        </Dialog.Close>
      </div>
    </header>

    <div class="shrink-0 px-5 pt-4 pb-3">
      <Dialog.Description class="mb-3">
        Pick a logo to replace the editor's SVG. The component is named after
        it.
      </Dialog.Description>
      <div class="relative">
        <SearchIcon
          aria-hidden="true"
          size={14}
          class="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-neutral-500 dark:text-neutral-400"
        />
        <label for="svgl-search" class="sr-only">Search logos</label>
        <Input
          id="svgl-search"
          type="search"
          value={query}
          onValueChange={search}
          placeholder="Search logos…"
          autocomplete="off"
          spellcheck="false"
          enterkeyhint="search"
          aria-controls="svgl-results"
          class="pl-8"
        />
      </div>
    </div>

    {#if importError}
      <div
        role="alert"
        class={cn(
          "mx-5 mb-3 flex shrink-0 items-center justify-between gap-2 rounded-lg py-1 pr-1 pl-3 text-[0.8rem]",
          "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
        )}
      >
        <p class="min-w-0 truncate">{importError}</p>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Dismiss"
          class="text-red-700 hover:bg-red-100 hover:text-red-900 dark:text-red-300 dark:hover:bg-red-900/40 dark:hover:text-red-100"
          onclick={() => (importError = null)}
        >
          <XIcon aria-hidden="true" size={14} />
        </Button>
      </div>
    {/if}

    <div
      bind:this={scroller}
      id="svgl-results"
      class="h-104 min-h-0 shrink overflow-y-auto overscroll-contain border-t border-neutral-200 px-3 py-3 dark:border-neutral-800"
    >
      {#if loadError}
        <div
          role="alert"
          class="flex h-full flex-col items-center justify-center gap-3 text-center text-[0.8rem] text-neutral-600 dark:text-neutral-400"
        >
          <p>{loadError}</p>
          <Button variant="outline" size="sm" onclick={load}>
            <RefreshCwIcon aria-hidden="true" size={14} />
            Try again
          </Button>
        </div>
      {:else if !items}
        <ul aria-hidden="true" class="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {#each { length: 12 }, index (index)}
            <li
              class="flex h-24 animate-pulse flex-col items-center justify-center gap-2.5 rounded-lg bg-neutral-100 motion-reduce:animate-none dark:bg-neutral-900"
            ></li>
          {/each}
        </ul>
        <p class="sr-only" role="status">Loading logos…</p>
      {:else if results.length === 0}
        <div
          class="flex h-full flex-col items-center justify-center gap-2 text-center text-[0.8rem] text-neutral-600 dark:text-neutral-400"
        >
          <SearchXIcon aria-hidden="true" size={20} />
          <p>No logos match “{query.trim()}”.</p>
        </div>
      {:else}
        <ul class="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {#each shown as item (item.id)}
            {@const pending = pendingId === item.id}
            <li>
              <button
                type="button"
                title={item.title}
                aria-busy={pending}
                onclick={() => importSvg(item)}
                class={cn(
                  "flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-lg px-2 outline-none",
                  "hover:bg-neutral-100 focus-visible:ring-3 focus-visible:ring-neutral-400/50 dark:hover:bg-neutral-900 dark:focus-visible:ring-neutral-500/50",
                  pending && "bg-neutral-100 dark:bg-neutral-900",
                )}
              >
                <span class="relative grid size-8 place-items-center">
                  <img
                    src={routeFor(item.route, theme)}
                    alt=""
                    width="32"
                    height="32"
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                    class={cn("size-8 object-contain", pending && "opacity-30")}
                  />
                  {#if pending}
                    <LoaderCircleIcon
                      aria-hidden="true"
                      size={16}
                      class="absolute animate-spin motion-reduce:animate-none"
                    />
                  {/if}
                </span>
                <span
                  class="w-full truncate text-center text-xs text-neutral-700 dark:text-neutral-300"
                >
                  {item.title}
                </span>
              </button>
            </li>
          {/each}
        </ul>
        {#if hasMore}
          <div {@attach sentinel} aria-hidden="true" class="h-px"></div>
        {/if}
      {/if}
    </div>

    <footer
      class="flex shrink-0 items-center justify-between gap-2 border-t border-neutral-200 px-5 py-2.5 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400"
    >
      <p role="status" aria-live="polite">
        {#if items}
          {results.length}
          {results.length === 1 ? "logo" : "logos"}
        {/if}
      </p>
      <ExternalLink
        href="https://svgl.app"
        class="underline-offset-2 hover:text-neutral-900 hover:underline dark:hover:text-neutral-50"
      >
        Powered by svgl
      </ExternalLink>
    </footer>
  </Dialog.Content>
</Dialog.Root>
