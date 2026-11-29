export const ONE_YEAR = 60 * 60 * 24 * 365;
export const MAX_COOKIE_SIZE = 3800;

export interface CookieReader {
  get(name: string): string | undefined;
}

export type Parser<T> = (value: unknown) => T | null;

const hasDocument = () => typeof document !== "undefined";

export const readCookie = (name: string): string | null => {
  if (!hasDocument()) return null;
  const prefix = `${name}=`;
  const raw = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix))
    ?.slice(prefix.length);
  if (raw === undefined) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
};

export const writeCookie = (
  name: string,
  value: string,
  maxAge = ONE_YEAR,
): boolean => {
  if (!hasDocument()) return false;
  const encoded = encodeURIComponent(value);
  if (name.length + encoded.length > MAX_COOKIE_SIZE) return false;
  document.cookie = `${name}=${encoded}; path=/; max-age=${maxAge}; samesite=lax`;
  return true;
};

export const removeCookie = (name: string): void => {
  if (!hasDocument()) return;
  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
};

export const cookieStorage = {
  getItem: (key: string) => readCookie(key),
  setItem: (key: string, value: string) => {
    writeCookie(key, value);
  },
};

export const readLocal = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeLocal = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

export const removeLocal = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch {
    console.error("[storage] Failed to remove localStorage item");
  }
};

export const parseJson = <T>(
  raw: string | null | undefined,
  parse: Parser<T>,
): T | null => {
  if (!raw) return null;
  try {
    return parse(JSON.parse(raw));
  } catch {
    return null;
  }
};

export interface Persisted<T> {
  read(cookies?: CookieReader): T | null;
  write(value: T): void;
  remove(): void;
}

export const persisted = <T>({
  key,
  parse,
  cookie = true,
}: {
  key: string;
  parse: Parser<T>;
  cookie?: boolean;
}): Persisted<T> => ({
  read(cookies) {
    if (cookies) return cookie ? parseJson(cookies.get(key), parse) : null;
    return (
      (cookie ? parseJson(readCookie(key), parse) : null) ??
      parseJson(readLocal(key), parse)
    );
  },
  write(value) {
    const json = JSON.stringify(value);
    if (cookie && writeCookie(key, json)) {
      removeLocal(key);
      return;
    }
    if (cookie) removeCookie(key);
    writeLocal(key, json);
  },
  remove() {
    removeCookie(key);
    removeLocal(key);
  },
});

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const oneOf = <T>(
  options: readonly T[],
  value: unknown,
): T | undefined => (options.includes(value as T) ? (value as T) : undefined);

export const boolean = (value: unknown): boolean | undefined =>
  typeof value === "boolean" ? value : undefined;

export const string = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;
