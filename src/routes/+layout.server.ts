import type { LayoutServerLoad } from "./$types";
import { SOUNDS_COOKIE } from "@/utils/sounds.svelte";

export const load: LayoutServerLoad = ({ cookies }) => ({
  soundsEnabled: cookies.get(SOUNDS_COOKIE) !== "off",
});
