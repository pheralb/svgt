import { minimal } from "@/audio";
import { createContext } from "svelte";
import { definePatch, ensureReady } from "@web-kits/audio";

type SoundName = keyof typeof minimal._patch.sounds;

export const SOUNDS_COOKIE = "svgt-sounds";

const ONE_YEAR = 60 * 60 * 24 * 365;

const CLICKABLE = [
  "button",
  "a[href]",
  "summary",
  '[role="button"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
].join(",");

const patch = definePatch(minimal._patch);

export class Sounds {
  enabled = $state(true);

  constructor(enabled: boolean) {
    this.enabled = enabled;
  }

  set(enabled: boolean): void {
    this.enabled = enabled;
    document.cookie = `${SOUNDS_COOKIE}=${enabled ? "on" : "off"}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
  }

  play(name: SoundName, force = false): void {
    if (!this.enabled && !force) return;
    if (!patch.sounds.includes(name)) return;
    void ensureReady()
      .then(() => patch.play(name))
      .catch(() => {});
  }

  handleClick = (event: MouseEvent): void => {
    if (!this.enabled || !(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLElement>(CLICKABLE);
    if (!target || isDisabled(target)) return;
    const name = target.dataset.sound ?? "click";
    if (name !== "none") this.play(name);
  };
}

const isDisabled = (el: HTMLElement) =>
  el.matches(":disabled") ||
  el.hasAttribute("data-disabled") ||
  el.getAttribute("aria-disabled") === "true";

export const [getSounds, setSounds] = createContext<Sounds>();
