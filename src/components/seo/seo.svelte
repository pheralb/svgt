<script lang="ts">
  import { page } from "$app/state";
  import { globals } from "@/globals";

  interface Props {
    title: string;
    description?: string;
    ogTitle?: string;
    ogSubtitle?: string;
  }

  let {
    title,
    description = globals.appDescription,
    ogTitle,
    ogSubtitle,
  }: Props = $props();

  const canonical = $derived(new URL(page.url.pathname, page.url.origin).href);

  const image = $derived.by(() => {
    const url = new URL("/og", page.url.origin);
    url.searchParams.set("title", ogTitle ?? title);
    if (ogSubtitle) url.searchParams.set("subtitle", ogSubtitle);
    return url.href;
  });
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={globals.appTitle} />
  <meta property="og:url" content={canonical} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={image} />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={ogTitle ?? title} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={image} />
</svelte:head>
