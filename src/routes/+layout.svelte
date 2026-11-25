<script lang="ts">
  import type { LayoutProps } from "./$types";

  // Styles
  import "@/styles/globals.css";
  import { ModeWatcher } from "mode-watcher";

  // Layout
  import AppSidebar from "@/components/sidebar/app-sidebar.svelte";

  let { children }: LayoutProps = $props();
</script>

<ModeWatcher />
<div class="flex h-dvh">
  <AppSidebar />
  <main class="min-w-0 flex-1 overflow-auto">
    {@render children()}
  </main>
</div>
