import { describe, expect, it } from "vitest";
import { formatJavaScript } from "../lib/code-format";

describe("formatação de código JavaScript", () => {
  it("formata o código sem executá-lo", async () => {
    await expect(formatJavaScript("const message='hello';console.log(message)")).resolves.toBe(
      'const message = "hello";\nconsole.log(message);\n',
    );
  });

  it("reporta erros de sintaxe em vez de alterar o código", async () => {
    await expect(formatJavaScript("const = ;")).rejects.toThrow();
  });
});
