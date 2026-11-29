<script lang="ts">
  import type { TocHeading, TocNode } from "@mdsvex/plugin-toc";

  import { toc_tree } from "@mdsvex/plugin-toc";
  import { cn } from "@/utils/cn";

  interface Props {
    headings: TocHeading[];
    minDepth?: number;
    maxDepth?: number;
    onnavigate?: (id: string, event: MouseEvent) => void;
  }

  let { headings, minDepth = 2, maxDepth = 3, onnavigate }: Props = $props();

  const listed = $derived(
    headings.filter((h) => h.depth >= minDepth && h.depth <= maxDepth),
  );
  const tree = $derived(toc_tree(listed));

  const OFFSET = 96;
  let active = $state<string | undefined>();

  $effect(() => {
    const ids = listed.map((h) => h.id);
    let frame = 0;

    const update = () => {
      frame = 0;
      let current: string | undefined = ids[0];
      for (const headingId of ids) {
        const el = document.getElementById(headingId);
        if (!el) continue;
        if (el.getBoundingClientRect().top > OFFSET) break;
        current = headingId;
      }
      const scroller = document.querySelector("main");
      if (
        scroller &&
        scroller.scrollHeight > scroller.clientHeight &&
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
      ) {
        current = ids.at(-1);
      }
      active = current;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  });
</script>

{#snippet list(nodes: TocNode[], nested: boolean)}
  <ul
    class={cn(
      "flex flex-col",
      nested
        ? "mt-0.5 ml-2.5 border-l border-neutral-200 pl-2 dark:border-neutral-800"
        : "gap-1",
    )}
  >
    {#each nodes as node (node.id)}
      {@const current = node.id === active}
      <li>
        <a
          href="#{node.id}"
          aria-current={current ? "location" : undefined}
          onclick={(event) => onnavigate?.(node.id, event)}
          class={cn(
            "block rounded-md px-2.5 text-neutral-600 dark:text-neutral-400",
            nested ? "py-1" : "py-1.5",
            "hover:bg-black/5 hover:text-neutral-950 dark:hover:bg-white/5 dark:hover:text-neutral-50",
            "outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 dark:focus-visible:ring-neutral-400",
            current && "text-neutral-950 dark:text-white",
          )}
        >
          {node.text}
        </a>
        {#if node.children.length > 0}
          {@render list(node.children, true)}
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

{#if tree.length > 0}
  <nav aria-label="On this page" class="text-[13px]/5">
    {@render list(tree, false)}
  </nav>
{/if}
