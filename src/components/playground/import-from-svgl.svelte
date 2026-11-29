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
    class="overflow-hidden sm:max-w-xl"
  >
    <Dialog.Header class="pr-8">
      <Dialog.Title>Add a logo</Dialog.Title>
      <Dialog.Description>
        It replaces the current SVG and names the component.
      </Dialog.Description>
    </Dialog.Header>

    <div class="relative shrink-0">
      <SearchIcon
        aria-hidden="true"
        size={16}
        class="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-neutral-500 dark:text-neutral-400"
      />
      <label for="svgl-search" class="sr-only">Search logos</label>
      <Input
        id="svgl-search"
        type="search"
        value={query}
        onValueChange={search}
        placeholder="Search..."
        autocomplete="off"
        spellcheck="false"
        enterkeyhint="search"
        aria-controls="svgl-results"
        class="pl-8"
      />
    </div>

    {#if importError}
      <div
        role="alert"
        class={cn(
          "flex shrink-0 items-center justify-between gap-2 rounded-lg py-1 pr-1 pl-3 text-[0.8rem]",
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
      class="-mx-4 h-96 min-h-0 shrink overflow-y-auto overscroll-contain px-4 py-1"
    >
      {#if loadError}
        <div
          role="alert"
          class="flex h-full flex-col items-center justify-center gap-3 text-center text-[0.8rem] text-neutral-600 dark:text-neutral-400"
        >
          <p>{loadError}</p>
          <Button variant="outline" size="sm" onclick={load}>
            <RefreshCwIcon aria-hidden="true" size={14} />
            <span>Try again</span>
          </Button>
        </div>
      {:else if !items}
        <ul aria-hidden="true" class="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {#each { length: 12 }, index (index)}
            <li
              class="h-24 animate-pulse rounded-lg bg-neutral-100 motion-reduce:animate-none dark:bg-white/5"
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
                  "group flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-lg px-2 outline-none",
                  "transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] motion-reduce:transition-none",
                  "hover:bg-neutral-950/5 dark:hover:bg-white/6",
                  "focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-inset dark:focus-visible:ring-neutral-400",
                  pending && "bg-neutral-950/5 dark:bg-white/6",
                )}
              >
                <img
                  src={routeFor(item.route, theme)}
                  alt=""
                  width="32"
                  height="32"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  class="size-8 object-contain"
                />
                <span
                  class={cn(
                    "flex w-full min-w-0 items-center justify-center gap-1.5 text-xs text-neutral-600 group-hover:text-neutral-950 dark:text-neutral-400 dark:group-hover:text-neutral-50",
                    pending && "text-neutral-950 dark:text-neutral-50",
                  )}
                >
                  {#if pending}
                    <LoaderCircleIcon
                      aria-hidden="true"
                      size={12}
                      class="shrink-0 animate-spin motion-reduce:animate-none"
                    />
                    <span>Adding…</span>
                  {:else}
                    <span class="truncate">{item.title}</span>
                  {/if}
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

    <Dialog.Footer
      class="shrink-0 flex-row items-center gap-2 py-3 text-xs text-neutral-600 sm:justify-between dark:text-neutral-400"
    >
      <p role="status" aria-live="polite" class="mr-auto tabular-nums">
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
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
