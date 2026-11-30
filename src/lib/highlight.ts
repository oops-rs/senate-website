import { codeToHtml } from "shiki";

/** Build-time Shiki highlighting with a transparent background. */
export function highlight(code: string, lang: string): Promise<string> {
  return codeToHtml(code.trimEnd(), {
    lang,
    theme: "github-dark-default",
    transformers: [
      {
        pre(node) {
          node.properties.style = "background: transparent;";
          node.properties.tabindex = "0";
        },
      },
    ],
  });
}
