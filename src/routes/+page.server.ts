import type { PageServerLoad } from "./$types";
import { resizableStorageKey } from "@ui-sdk/svelte/resizable";
import { isRecord, parseJson } from "@/utils/storage";

const PANELS = "playground-input,playground-output";

const parseLayout = (value: unknown) =>
  isRecord(value) ? (value as Record<string, number[]>) : null;

export const load: PageServerLoad = ({ cookies, locals }) => {
  const saved =
    parseJson(cookies.get(resizableStorageKey("playground")), parseLayout) ??
    {};
  const [input = 50, output = 50] = saved[PANELS] ?? [];
  return { layout: { input, output }, playground: locals.playground };
};
