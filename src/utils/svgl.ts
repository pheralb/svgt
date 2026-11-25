const API_URL = "https://api.svgl.app";
const CACHE_KEY = "svgl:list";
const CACHE_TTL = 1000 * 60 * 30;

export type ThemeRoute = { light: string; dark: string };

export interface SvglItem {
  id: number;
  title: string;
  category: string | string[];
  route: string | ThemeRoute;
  url: string;
  wordmark?: string | ThemeRoute;
  brandUrl?: string;
}

export type Theme = "light" | "dark";
export type IndexedSvglItem = SvglItem & { search: string };

const index = (items: SvglItem[]): IndexedSvglItem[] =>
  items.map((item) => ({
    ...item,
    search: [item.title, ...[item.category].flat()].join(" ").toLowerCase(),
  }));

const readCache = (): SvglItem[] | null => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { time, items } = JSON.parse(raw) as {
      time: number;
      items: SvglItem[];
    };
    return Date.now() - time < CACHE_TTL ? items : null;
  } catch {
    return null;
  }
};

const writeCache = (items: SvglItem[]) => {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ time: Date.now(), items }),
    );
  } catch {
    // Storage full or unavailable: the in-memory cache still works.
  }
};

let listPromise: Promise<IndexedSvglItem[]> | null = null;

/**
 * The API has no pagination, so the list is fetched once per session
 * (memory + sessionStorage, as the svgl docs recommend) and paged on the client.
 */
export const getSvgs = (): Promise<IndexedSvglItem[]> => {
  if (listPromise) return listPromise;
  const cached = readCache();
  if (cached) return (listPromise = Promise.resolve(index(cached)));

  listPromise = fetch(API_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`svgl responded ${response.status}`);
      return response.json() as Promise<SvglItem[]>;
    })
    .then((items) => {
      writeCache(items);
      return index(items);
    })
    .catch((error: unknown) => {
      listPromise = null; // allow retry
      throw error;
    });
  return listPromise;
};

export const routeFor = (route: string | ThemeRoute, theme: Theme) =>
  typeof route === "string" ? route : route[theme];

/** `route` URLs on svgl.app have no CORS headers; the API's /svg endpoint does. */
export const fetchSvg = async (
  route: string,
  signal?: AbortSignal,
): Promise<string> => {
  const file = route.slice(route.lastIndexOf("/") + 1);
  const response = await fetch(`${API_URL}/svg/${encodeURIComponent(file)}`, {
    signal,
  });
  if (!response.ok) throw new Error(`svgl responded ${response.status}`);
  return response.text();
};
