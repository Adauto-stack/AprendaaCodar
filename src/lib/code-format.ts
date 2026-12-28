import * as prettier from "prettier/standalone";
import babel from "prettier/plugins/babel";
import estree from "prettier/plugins/estree";

export function formatJavaScript(code: string) {
  return prettier.format(code, {
    parser: "babel",
    plugins: [babel, estree],
    printWidth: 100,
    semi: true,
    singleQuote: false,
    tabWidth: 2,
    trailingComma: "all",
  });
}
