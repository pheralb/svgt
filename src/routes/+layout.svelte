<script lang="ts">
  import type { LayoutProps } from "./$types";

  import "@/styles/globals.css";

  let { children }: LayoutProps = $props();
</script>

{@render children()}
