<script lang="ts">
  import { globals } from "@/globals";
  import Seo from "@/components/seo/seo.svelte";
  import Readme from "../../../../packages/cli/README.md";
</script>

<Seo
  title="CLI - Docs - {globals.appTitle}"
  ogTitle="@svgt/cli"
  description="A CLI to transform SVG files into frontend components."
/>

<Readme />
