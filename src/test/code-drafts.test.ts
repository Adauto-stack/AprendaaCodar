import { describe, expect, it } from "vitest";
import { lessonDraftKey, readCodeDraft, saveCodeDraft } from "../lib/code-drafts";

describe("rascunhos de código das fases", () => {
  function createStorage() {
    const values = new Map<string, string>();
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
  }

  it("salva o código e o recupera depois de recriar o editor", () => {
    const key = lessonDraftKey("user-123", 7);
    const unfinishedCode = "const answer = 42;";
    const storage = createStorage();

    saveCodeDraft(key, unfinishedCode, storage);

    expect(readCodeDraft(key, "// código inicial", storage)).toBe(unfinishedCode);
  });

  it("mantém rascunhos separados por usuário e fase", () => {
    const firstUserKey = lessonDraftKey("user-123", 7);
    const otherLessonKey = lessonDraftKey("user-123", 8);
    const otherUserKey = lessonDraftKey("user-456", 7);
    const storage = createStorage();

    saveCodeDraft(firstUserKey, "console.log('meu rascunho');", storage);

    expect(readCodeDraft(otherLessonKey, "// inicial", storage)).toBe("// inicial");
    expect(readCodeDraft(otherUserKey, "// inicial", storage)).toBe("// inicial");
  });

  it("usa o código inicial quando ainda não existe rascunho", () => {
    expect(readCodeDraft(lessonDraftKey("user-123", 1), "console.log('oi')", createStorage())).toBe(
      "console.log('oi')",
    );
  });
});
