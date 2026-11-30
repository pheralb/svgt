import type { RequestHandler } from "./$types";

import { render } from "svelte/server";
import ImageResponse from "takumi-js/response";

import { globals } from "@/globals";
import style from "@/styles/og.css?inline";
import OgImage from "@/components/og-image/og-image.svelte";

const WIDTH = 1200;
const HEIGHT = 630;

const FONTS = [
  { name: "Geist", file: "Geist.woff2", generic: "sans-serif" },
  { name: "GeistSerif", file: "GeistSerif.woff2", generic: "serif" },
  { name: "GeistMono", file: "GeistMono.woff2", generic: "monospace" },
] as const;

let fontsCache: Promise<
  {
    name: string;
    data: ArrayBuffer;
    generic: (typeof FONTS)[number]["generic"];
  }[]
> | null = null;

const loadFonts = (fetch: typeof globalThis.fetch) =>
  (fontsCache ??= Promise.all(
    FONTS.map(async ({ name, file, generic }) => {
      const res = await fetch(`/fonts/${file}`);
      if (!res.ok) throw new Error(`Failed to load font ${file}`);
      return { name, generic, data: await res.arrayBuffer() };
    }),
  ).catch((error) => {
    fontsCache = null;
    throw error;
  }));

const param = (url: URL, key: string, max: number) => {
  const value = url.searchParams.get(key)?.trim();
  return value ? value.slice(0, max) : undefined;
};

export const GET: RequestHandler = async ({ url, fetch }) => {
  const { head, body } = await render(OgImage, {
    props: {
      title: param(url, "title", 90) ?? globals.appSubtitle,
      description: param(url, "description", 160) ?? globals.appDescription,
    },
  });

  const response = new ImageResponse(`${head}${body}`, {
    width: WIDTH,
    height: HEIGHT,
    css: style,
    fonts: await loadFonts(fetch),
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
    onError: (error) => console.error("[og]", error),
  });

  try {
    await response.ready;
    return response;
  } catch {
    return new Response("Failed to generate image", { status: 500 });
  }
};
