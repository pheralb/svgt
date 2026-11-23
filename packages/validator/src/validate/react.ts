import { checkReactSvgAttributes } from "../svg-attributes/react-svg-attributes";
import { parse, result, safe, syntaxDiagnostics } from "../utils/shared";

export const validateReact = safe(["oxc-parser"], async (code, typescript) => {
  const filename = typescript ? "component.tsx" : "component.jsx";
  const { program, errors } = await parse(code, filename);
  if (errors.length) {
    return result(["oxc-parser"], syntaxDiagnostics(code, errors));
  }

  return result(
    ["oxc-parser", "@types/react"],
    checkReactSvgAttributes(program, code),
  );
});
