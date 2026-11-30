<script lang="ts">
  import { globals } from "@/globals";
  import Seo from "@/components/seo/seo.svelte";
  import Readme from "../../../packages/core/README.md";
</script>

<Seo
  title="Docs - {globals.appTitle}"
  ogTitle="@svgt/core"
  description="A zero-dependency library to transform SVG into components for React, Svelte, Vue, Angular, Astro and Web Components."
/>

<Readme />
