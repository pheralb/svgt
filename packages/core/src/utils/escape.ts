import type { SvgAttribute } from "../parser";

export const escapeAttribute = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export const escapeText = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const escapeBraces = (value: string): string =>
  value.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;");

export const escapeTemplateLiteral = (value: string): string =>
  value.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

export const htmlAttribute = (
  { name, value }: SvgAttribute,
  escape: (value: string) => string = escapeAttribute,
): string => `${name}="${escape(value)}"`;
