import { markupInScriptValidator, safe } from "../utils/shared";

export const validateWebComponents = safe(
  ["oxc-parser"],
  markupInScriptValidator({ typescript: "ts", javascript: "js" }),
);
