export class Debounced<T> {
  current: T = $state() as T;
  #delay: number;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(initial: T, delay = 300) {
    this.current = initial;
    this.#delay = delay;
  }

  set(value: T): void {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => (this.current = value), this.#delay);
  }

  /** Apply the value now (e.g. on blur or submit). */
  flush(value: T): void {
    clearTimeout(this.#timer);
    this.current = value;
  }
}
