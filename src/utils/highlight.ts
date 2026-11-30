import { codeToHtml, isSupportedLanguage } from "@pierre/highlights";
import { githubLight, pierreDarkSoft } from "@pierre/highlights/themes";

const decoder = new TextDecoder();

export const highlight = (code: string, lang: string): string | null => {
  if (!isSupportedLanguage(lang)) return null;
  return decoder.decode(
    codeToHtml(code, {
      lang,
      themes: { light: githubLight, dark: pierreDarkSoft },
      defaultColor: "light-dark()",
    }),
  );
};
