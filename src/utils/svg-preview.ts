export type PreviewTheme = "light" | "dark";

export interface SvgPreview {
  src: string;
  invert: boolean;
}

const TEXT_COLOR = { light: "#262626", dark: "#f5f5f5" } as const;

const INVERTED_TEXT_COLOR = "#171717";

const DARK_LUMINANCE = 0.1;

const NAMED: Record<string, [number, number, number]> = {
  black: [0, 0, 0],
  white: [255, 255, 255],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  dimgray: [105, 105, 105],
  dimgrey: [105, 105, 105],
  darkgray: [169, 169, 169],
  darkgrey: [169, 169, 169],
};

const PAINT =
  /(?:^|[\s;"'{])(fill|stroke|stop-color)\s*(?:=\s*["']|:\s*)([^"';>}]+)/gi;

const parseColor = (value: string): [number, number, number] | null => {
  if (value in NAMED) return NAMED[value];

  const hex = /^#([\da-f]{3,8})$/.exec(value)?.[1];
  if (hex) {
    const full =
      hex.length <= 4
        ? [...hex.slice(0, 3)].map((digit) => digit + digit).join("")
        : hex.slice(0, 6);
    if (full.length !== 6) return null;
    return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16)) as [
      number,
      number,
      number,
    ];
  }

  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(value);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];

  return null;
};

const luminance = ([r, g, b]: [number, number, number]) => {
  const linear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

export const isDarkMonochrome = (svg: string): boolean => {
  let hasFill = false;
  const colors: [number, number, number][] = [];

  for (const [, property, raw] of svg.matchAll(PAINT)) {
    const value = raw.trim().toLowerCase();
    if (property.toLowerCase() === "fill") hasFill = true;
    if (
      value === "none" ||
      value === "transparent" ||
      value === "inherit" ||
      value === "currentcolor" ||
      value.startsWith("url(")
    ) {
      continue;
    }
    const color = parseColor(value);
    if (!color) return false;
    colors.push(color);
  }

  // Shapes with no fill at all are painted black
  if (!hasFill) colors.push([0, 0, 0]);

  return (
    colors.length > 0 &&
    colors.every((color) => luminance(color) < DARK_LUMINANCE)
  );
};

const withColor = (svg: string, color: string) => {
  const root = /<svg\b[^>]*>/i.exec(svg);
  if (!root) return svg;
  const tag = root[0];
  const styled = /\sstyle=(["'])/i.test(tag)
    ? tag.replace(/(\sstyle=["'])/i, `$1color:${color};`)
    : tag.replace(/^<svg/i, `<svg style="color:${color}"`);
  return svg.slice(0, root.index) + styled + svg.slice(root.index + tag.length);
};

const toDataUrl = (svg: string) => {
  const source = /<svg[^>]*\sxmlns=/.test(svg)
    ? svg
    : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
};

export const svgPreview = (svg: string, theme: PreviewTheme): SvgPreview => {
  const invert = theme === "dark" && isDarkMonochrome(svg);
  const color = invert ? INVERTED_TEXT_COLOR : TEXT_COLOR[theme];
  return { src: toDataUrl(withColor(svg, color)), invert };
};
