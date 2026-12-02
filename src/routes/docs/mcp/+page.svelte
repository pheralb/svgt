<script lang="ts">
  import { globals } from "@/globals";
  import Seo from "@/components/seo/seo.svelte";
  import Readme from "../../../../packages/mcp/README.md";
</script>

<Seo
  title="MCP - Docs - {globals.appTitle}"
  ogTitle="@svgt/mcp"
  ogSubtitle={globals.mcpDescription}
  description={globals.mcpDescription}
/>

<Readme />
