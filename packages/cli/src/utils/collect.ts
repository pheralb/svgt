export const collect = (value: string, previous: string[]): string[] => [
  ...previous,
  value,
];
