import type { PageServerLoad } from "./$types";
import { resizableStorageKey } from "@ui-sdk/svelte/resizable";

const PANELS = "playground-input,playground-output";

export const load: PageServerLoad = ({ cookies }) => {
  let saved: Record<string, number[]> = {};
  try {
    saved = JSON.parse(
      cookies.get(resizableStorageKey("playground")) ?? "{}",
    ) as Record<string, number[]>;
  } catch {
    console.warn("Failed to parse playground layout cookie.");
  }
  const [input = 50, output = 50] = saved[PANELS] ?? [];
  return { layout: { input, output } };
};
