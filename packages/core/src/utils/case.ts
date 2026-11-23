export const toPascalCase = (value: string): string => {
  const pascal = value
    .replace(/\.svg$/i, "")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((word) => word[0]!.toUpperCase() + word.slice(1))
    .join("");
  if (!pascal) return "SvgIcon";
  return /^\d/.test(pascal) ? `Svg${pascal}` : pascal;
};

export const toKebabCase = (value: string): string =>
  value
    .replace(/([a-z\d])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

export const toCamelCase = (value: string): string =>
  value.replace(/[-:]([a-z])/g, (_, char: string) => char.toUpperCase());
