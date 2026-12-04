<script lang="ts">
  import type { LayoutProps } from "./$types";

  // Styles
  import "@/styles/globals.css";
  import { untrack } from "svelte";
  import { afterNavigate } from "$app/navigation";
  import { ModeWatcher } from "mode-watcher";
  import { Sounds, setSounds } from "@/utils/sounds.svelte";

  // Layout
  import AppSidebar from "@/components/sidebar/app-sidebar.svelte";

  let main = $state<HTMLElement>();
  let { children, data }: LayoutProps = $props();

  export const snapshot = {
    capture: () => main?.scrollTop ?? 0,
    restore: (top: number) => main?.scrollTo({ top }),
  };

  afterNavigate(({ from, to, type }) => {
    if (type === "enter" || type === "popstate" || to?.url.hash) return;
    if (from?.url.pathname === to?.url.pathname) return;
    main?.scrollTo({ top: 0 });
  });

  // App Sounds
  const sounds = setSounds(
    new Sounds(untrack(() => data.soundsEnabled === true)),
  );
</script>

<ModeWatcher />
<svelte:document onclick={sounds.handleClick} />
<div
  class="flex h-dvh flex-col md:flex-row max-md:short:h-auto max-md:short:min-h-dvh"
>
  <AppSidebar />
  <main
    bind:this={main}
    class="min-h-0 min-w-0 flex-1 overflow-auto max-md:short:flex-none max-md:short:overflow-visible"
  >
    {@render children()}
  </main>
</div>
