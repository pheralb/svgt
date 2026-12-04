import { jsxValidator } from "./jsx";
import { checkPreactSvgAttributes } from "../svg-attributes/preact-svg-attributes";

export const validatePreact = jsxValidator("preact", checkPreactSvgAttributes);
