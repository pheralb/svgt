import type { SvgElement } from "../parser";
import type { PrinterOptions } from "../printer";

import {
  escapeAttribute,
  escapeBraces,
  escapeText,
  htmlAttribute,
} from "./escape";

export const RAW_TEXT_ELEMENTS: Set<string> = new Set(["style", "script"]);

export const bracedTemplate = (
  spread?: string,
): Pick<PrinterOptions, "attribute" | "text" | "spread"> => ({
  attribute: (attribute) =>
    htmlAttribute(attribute, (value) => escapeBraces(escapeAttribute(value))),
  text: (value, parent) =>
    RAW_TEXT_ELEMENTS.has(parent.name)
      ? value
      : escapeBraces(escapeText(value)),
  spread,
});

export const walk = (
  element: SvgElement,
  visit: (element: SvgElement) => void,
): void => {
  visit(element);
  for (const child of element.children) {
    if (child.type === "element") walk(child, visit);
  }
};
