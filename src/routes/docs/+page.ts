import type { PageLoad } from "./$types";

import { plugin_data } from "../../../packages/core/README.md";

export const load: PageLoad = () => ({
  headings: plugin_data?.toc?.headings ?? [],
  docsPage: "index" as const,
});
