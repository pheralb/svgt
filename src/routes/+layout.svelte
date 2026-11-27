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
<div class="flex h-dvh">
  <AppSidebar />
  <main class="min-w-0 flex-1 overflow-auto">
    {@render children()}
  </main>
</div>
