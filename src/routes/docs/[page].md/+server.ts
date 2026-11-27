import type { RequestHandler } from "./$types";

import { error } from "@sveltejs/kit";
import { docsMarkdown, type DocsPage } from "@/utils/docs";

export const GET: RequestHandler = ({ params }) => {
  if (!Object.hasOwn(docsMarkdown, params.page)) error(404, "Not found");
  return new Response(docsMarkdown[params.page as DocsPage], {
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
};
