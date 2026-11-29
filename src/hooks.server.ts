import type { Handle } from "@sveltejs/kit/hooks";

import { readPlaygroundState } from "@/components/playground/persisted";

export const handle: Handle = ({ event, resolve }) => {
  event.locals.playground = readPlaygroundState(event.cookies);
  return resolve(event);
};
