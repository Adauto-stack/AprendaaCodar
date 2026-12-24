import { describe, expect, it } from "vitest";
import { instrumentCode, sandboxDocument } from "../lib/code-runner";

describe("isolamento do editor", () => {
  it("protege repetições com e sem blocos", () => {
    expect(instrumentCode("while(true) console.log(1);")).toContain("{__guard();console.log(1);}");
    expect(instrumentCode("for(;;) {}")).toContain("{__guard();}");
  });

  it("não permite que texto do código encerre o documento", () => {
    const html = sandboxDocument('console.log("</script>");', "teste", false);
    expect(html).not.toContain('console.log("</script>');
    expect(html).toContain("connect-src data:");
  });
});
