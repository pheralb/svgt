<script lang="ts">
  import type { LayoutProps } from "./$types";

  // Styles
  import "@/styles/globals.css";
  import { untrack } from "svelte";
  import { ModeWatcher } from "mode-watcher";
  import { Sounds, setSounds } from "@/utils/sounds.svelte";

  // Layout
  import AppSidebar from "@/components/sidebar/app-sidebar.svelte";

  let { children, data }: LayoutProps = $props();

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
    class="min-h-0 min-w-0 flex-1 overflow-auto max-md:short:flex-none max-md:short:overflow-visible"
  >
    {@render children()}
  </main>
</div>
