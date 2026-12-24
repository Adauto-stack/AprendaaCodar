import { describe, expect, it } from "vitest";
import {
  canOpenLesson,
  levelProgress,
  levels,
  lessons,
  megaProject,
  totalLessons,
  validateResult,
} from "../lib/learning";

describe("progressão da aventura", () => {
  it("mantém oito níveis, mini-projetos e o mega projeto final em sequência", () => {
    expect(levels).toHaveLength(8);
    expect(totalLessons).toBe(98);
    expect(lessons.map((lesson) => lesson.id)).toEqual(
      Array.from({ length: 98 }, (_, index) => index + 1),
    );
    expect(megaProject.id).toBe(98);
    expect(megaProject.megaProject).toBe(true);
  });

  it("não libera a próxima fase antes de concluir a anterior", () => {
    expect(canOpenLesson(2, [])).toBe(false);
    expect(canOpenLesson(2, [1])).toBe(true);
  });

  it("só libera o próximo nível depois do mini-projeto", () => {
    expect(
      canOpenLesson(
        12,
        Array.from({ length: 10 }, (_, index) => index + 1),
      ),
    ).toBe(false);
    expect(
      canOpenLesson(
        12,
        Array.from({ length: 11 }, (_, index) => index + 1),
      ),
    ).toBe(true);
  });

  it("só libera o mega projeto após concluir os oito níveis", () => {
    expect(
      canOpenLesson(
        megaProject.id,
        Array.from({ length: 96 }, (_, index) => index + 1),
      ),
    ).toBe(false);
    expect(
      canOpenLesson(
        megaProject.id,
        Array.from({ length: 97 }, (_, index) => index + 1),
      ),
    ).toBe(true);
  });

  it("conta progresso sem duplicar fases", () => {
    expect(levelProgress(1, [1, 1, 2])).toEqual({ done: 2, total: 11 });
  });

  it("usa teoria paginável, demonstrações, desafios e projetos do guia atualizado", () => {
    expect(lessons[0]?.theory).toContain(
      "JavaScript (JS) é uma linguagem de programação",
    );
    expect(lessons[0]?.examples).toHaveLength(2);
    expect(lessons[0]?.examples[0]?.expectedOutput).toContain("Olá, mundo!");
    expect(lessons[0]?.expectedOutput).toContain("Olá, meu nome é Alex.");
    expect(lessons.every((lesson) => lesson.theorySections.length > 0)).toBe(true);
    expect(lessons.some((lesson) => lesson.theorySections.length > 1)).toBe(true);
    expect(lessons[0]?.challenge).toContain("Primeira transmissão");
    expect(lessons[0]?.hint).toContain("Use aspas para mensagens");
    expect(lessons[10]?.challenge).toContain(
      "Crie uma calculadora que recebe dois valores",
    );
    expect(lessons[10]?.hint).toContain("Construa primeiro o caso de soma");
    expect(megaProject.challenge).toContain("Etapa 1 — Modelagem do catálogo");
    expect(megaProject.hint).toContain("Não implemente tudo de uma vez");
  });

  it("valida os dados e o cálculo solicitado na primeira missão", () => {
    const lesson = lessons[0]!;
    const code =
      'console.log("Olá, meu nome é Alex.");\nconsole.log("Estou aprendendo JavaScript.");\nconsole.log(7 + 5);';

    expect(validateResult(lesson, code, lesson.expectedOutput)).toBe(true);
    expect(
      validateResult(
        lesson,
        'console.log("Olá, meu nome é Alex.");\nconsole.log("Estou aprendendo JavaScript.");\nconst soma = 12;\nconsole.log(soma);',
        lesson.expectedOutput,
      ),
    ).toBe(false);
    expect(
      validateResult(lesson, code, "Olá, meu nome é Alex.\nEstou aprendendo JavaScript.\n12\nErro"),
    ).toBe(false);
  });

  it("exige o laço ensinado, não apenas a mesma sequência de saída", () => {
    const lesson = {
      ...lessons.find((item) => item.concept === "for")!,
      title: "Contador com for",
      concept: "for",
      expectedOutput: "1\n2\n3\n4\n5",
    };

    expect(
      validateResult(lesson, "for (let i = 1; i <= 5; i++) console.log(i);", lesson.expectedOutput),
    ).toBe(true);
    expect(
      validateResult(
        lesson,
        "console.log(1);\nconsole.log(2);\nconsole.log(3);\nconsole.log(4);\nconsole.log(5);",
        lesson.expectedOutput,
      ),
    ).toBe(false);
    expect(
      validateResult(
        lesson,
        "for (let i = 1; i <= 5; i++) {} console.log(1);\nconsole.log(2);\nconsole.log(3);\nconsole.log(4);\nconsole.log(5);",
        lesson.expectedOutput,
      ),
    ).toBe(false);

    const iterationLesson = {
      ...lesson,
      title: "Iteração" as const,
      expectedOutput: "1\n2\n3",
    };
    expect(
      validateResult(
        iterationLesson,
        "const values = [1, 2, 3]; values.forEach((value) => console.log(value));",
        iterationLesson.expectedOutput,
      ),
    ).toBe(true);
  });
});
