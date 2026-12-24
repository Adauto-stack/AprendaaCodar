import learningGuide from '../../Instrucoes/guia_javascript_8_niveis_completo.txt?raw';

export type PracticeExample = {
  title: string;
  code: string;
  explanation: string;
  expectedOutput: string;
  experiment?: string;
};

export type GuideLesson = {
  title: string;
  theory: string;
  theorySections: string[];
  examples: PracticeExample[];
  challenge: string;
  expectedOutput: string;
  additionalTests: string;
  hint: string;
};

export type GuideProject = {
  title: string;
  objective: string;
  environment: string;
  requirements: string;
  starterCode: string;
  expectedOutput: string;
  tests: string;
  hint: string;
};

export type GuideLevel = {
  id: number;
  title: string;
  overview: string;
  lessons: GuideLesson[];
  project: GuideProject;
};

export type GuideFinalProject = {
  objective: string;
  specification: string;
  expectedOutput: string;
  tests: string;
  hint: string;
};

function cleanText(text: string) {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/^[ \t]*[-=#]{3,}[ \t]*$/gm, '')
    .trim();
}

function extractBetween(text: string, startMarker: string, endMarkers: string[]) {
  const start = text.indexOf(startMarker);
  if (start < 0) {
    throw new Error(`O guia não contém a seção "${startMarker}".`);
  }

  const contentStart = start + startMarker.length;
  const ends = endMarkers
    .map((marker) => text.indexOf(marker, contentStart))
    .filter((index) => index >= 0);
  if (!ends.length) {
    throw new Error(`O guia não contém o encerramento da seção "${startMarker}".`);
  }

  const content = cleanText(text.slice(contentStart, Math.min(...ends)));
  if (!content) {
    throw new Error(`A seção "${startMarker}" está vazia no guia.`);
  }

  return content;
}

function extractToEnd(text: string, startMarker: string) {
  const start = text.indexOf(startMarker);
  if (start < 0) {
    throw new Error(`O guia não contém a seção "${startMarker}".`);
  }

  const content = cleanText(text.slice(start + startMarker.length));
  if (!content) {
    throw new Error(`A seção "${startMarker}" está vazia no guia.`);
  }

  return content;
}

function splitLongParagraph(paragraph: string, limit: number) {
  if (paragraph.length <= limit) return [paragraph];

  const sentences = paragraph.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ0-9])/u);
  if (sentences.length === 1) return [paragraph];

  const chunks: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if (current && current.length + sentence.length + 1 > limit) {
      chunks.push(current);
      current = '';
    }
    current = current ? `${current} ${sentence}` : sentence;
  }
  if (current) chunks.push(current);
  return chunks;
}

function splitTheoryIntoSections(theory: string) {
  const paragraphs = cleanText(theory)
    .split(/\n\s*\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .flatMap((paragraph) => splitLongParagraph(paragraph, 850));

  if (!paragraphs.length) {
    throw new Error('Uma aula do guia está sem teoria.');
  }

  const sections: string[] = [];
  let current = '';
  for (const paragraph of paragraphs) {
    if (current && current.length + paragraph.length + 2 > 1100) {
      sections.push(current);
      current = '';
    }
    current = current ? `${current}\n\n${paragraph}` : paragraph;
  }
  if (current) sections.push(current);
  return sections;
}

function parseExamples(text: string): PracticeExample[] {
  const headings = [...text.matchAll(/^[ \t]*Exemplo[ \t]+\d+[ \t]+—[ \t]+([^\r\n]+)[ \t]*$/gm)];
  if (!headings.length) {
    throw new Error('Uma aula do guia está sem demonstração prática.');
  }

  return headings.map((heading, index) => {
    const start = heading.index! + heading[0].length;
    const end = headings[index + 1]?.index ?? text.length;
    const exampleText = text.slice(start, end);
    const explanationMarker = 'Entenda o código:';
    const resultMarker = 'Resultado do exemplo:';
    const experimentMarker = 'Experimente:';
    const experimentExists = exampleText.includes(experimentMarker);
    const expectedOutputEnd = experimentExists ? experimentMarker : '';
    const expectedOutput = expectedOutputEnd
      ? extractBetween(exampleText, resultMarker, [expectedOutputEnd])
      : extractToEnd(exampleText, resultMarker);

    return {
      title: heading[1]!.trim(),
      code: extractBetween(exampleText, 'Código:', [explanationMarker]),
      explanation: extractBetween(exampleText, explanationMarker, [resultMarker]),
      expectedOutput,
      ...(experimentExists
        ? { experiment: extractToEnd(exampleText, experimentMarker) }
        : {}),
    };
  });
}

function parseLesson(text: string, title: string): GuideLesson {
  const theory = extractBetween(text, '[1. TEORIA]', ['[2. DEMONSTRAÇÃO PRÁTICA]']);
  const practical = extractBetween(text, '[2. DEMONSTRAÇÃO PRÁTICA]', ['[3. DESAFIO]']);
  const challenge = extractBetween(text, '[3. DESAFIO]', ['[SAÍDA ESPERADA]']);
  const testsMarker = 'Testes adicionais (em execuções separadas):';
  const hasAdditionalTests = text.includes(testsMarker);
  const expectedOutput = hasAdditionalTests
    ? extractBetween(text, '[SAÍDA ESPERADA]', [testsMarker])
    : extractBetween(text, '[SAÍDA ESPERADA]', ['[4. DICA]']);

  return {
    title,
    theory,
    theorySections: splitTheoryIntoSections(theory),
    examples: parseExamples(practical),
    challenge,
    expectedOutput,
    additionalTests: hasAdditionalTests
      ? extractBetween(text, testsMarker, ['[4. DICA]'])
      : '',
    hint: extractToEnd(text, '[4. DICA]'),
  };
}

function parseProject(text: string, title: string): GuideProject {
  const testsHeading = /\[TESTES[^\]]*\]/.exec(text)?.[0];
  const hintHeading = '[DICA DO MINI-PROJETO]';
  if (!testsHeading) {
    throw new Error(`O mini-projeto "${title}" está sem testes e critérios.`);
  }

  const starterMarker = 'Código inicial (opcional):';
  const requirementsMarker = '[REQUISITOS E ETAPAS]';
  const environmentMarker = /Ambiente(?:\s*\/\s*preparação| de preparação| de execução)?:/i.exec(text)?.[0];
  const starterCode = text.includes(starterMarker)
    ? extractBetween(text, starterMarker, [requirementsMarker])
    : '';
  const environmentEnds = text.includes(starterMarker)
    ? [starterMarker]
    : [requirementsMarker];
  const objectiveEndMarkers = [
    ...(environmentMarker ? [environmentMarker] : []),
    ...(text.includes(starterMarker) ? [starterMarker] : []),
    requirementsMarker,
  ];
  const requirementsEnd = '[SAÍDA ESPERADA]';

  return {
    title,
    objective: extractBetween(text, '[OBJETIVO]', objectiveEndMarkers),
    environment: environmentMarker
      ? extractBetween(text, environmentMarker, environmentEnds)
      : '',
    requirements: extractBetween(text, requirementsMarker, [requirementsEnd]),
    starterCode,
    expectedOutput: extractBetween(text, requirementsEnd, [testsHeading]),
    tests: extractBetween(text, testsHeading, [hintHeading]),
    hint: extractToEnd(text, hintHeading),
  };
}

function parseLevel(
  source: string,
  id: number,
  title: string,
  start: number,
  end: number,
): GuideLevel {
  const text = source.slice(start, end);
  const lessonHeadings = [
    ...text.matchAll(/^[ \t]*AULA[ \t]+\d+[ \t]+—[ \t]+([^\r\n]+)[ \t]*$/gm),
  ];
  const projectHeading = /^MINI-PROJETO DO NÍVEL:[ \t]*([^\r\n]+)/m.exec(text);

  if (!lessonHeadings.length || !projectHeading || projectHeading.index === undefined) {
    throw new Error(`O nível ${id} está sem aulas ou mini-projeto no guia.`);
  }

  const lessons = lessonHeadings.map((heading, index) => {
    const contentStart = heading.index! + heading[0].length;
    const contentEnd = lessonHeadings[index + 1]?.index ?? projectHeading.index!;
    return parseLesson(text.slice(contentStart, contentEnd), heading[1]!.trim());
  });

  const overviewStart = text.indexOf('CONTEÚDO DO NÍVEL');
  const overview =
    overviewStart < 0
      ? ''
      : cleanText(
          text.slice(overviewStart + 'CONTEÚDO DO NÍVEL'.length, lessonHeadings[0]!.index),
        );

  return {
    id,
    title: title.trim(),
    overview,
    lessons,
    project: parseProject(
      text.slice(projectHeading.index),
      projectHeading[1]!.trim(),
    ),
  };
}

function parseGuide(source: string) {
  const levelHeadings = [...source.matchAll(/^NÍVEL[ \t]+(\d+)[ \t]+—[ \t]+([^\r\n]+)$/gm)];
  const finalProjectHeading = /^PROJETO GERAL[ \t]+—/m.exec(source);

  if (!levelHeadings.length || finalProjectHeading?.index === undefined) {
    throw new Error('O guia precisa conter os níveis e o projeto geral.');
  }

  const levels = levelHeadings.map((heading, index) => {
    const start = heading.index!;
    const end = levelHeadings[index + 1]?.index ?? finalProjectHeading.index!;
    return parseLevel(source, Number(heading[1]), heading[2]!, start, end);
  });

  const finalProjectText = source.slice(finalProjectHeading.index);
  const testsHeading = /\[(?:TESTES|CRITÉRIOS)[^\]]*\]/.exec(finalProjectText)?.[0];
  const checklistHeading = 'CHECKLIST — PREPARAÇÃO PARA TYPESCRIPT';
  if (!testsHeading) {
    throw new Error('O projeto geral está sem testes e critérios de conclusão.');
  }

  return {
    levels,
    finalProject: {
      objective: extractBetween(finalProjectText, '[OBJETIVO]', ['[ESPECIFICAÇÃO E ETAPAS]']),
      specification: extractBetween(finalProjectText, '[ESPECIFICAÇÃO E ETAPAS]', ['[SAÍDA ESPERADA]']),
      expectedOutput: extractBetween(finalProjectText, '[SAÍDA ESPERADA]', [testsHeading]),
      tests: extractBetween(finalProjectText, testsHeading, ['[DICA DO PROJETO GERAL]']),
      hint: extractBetween(finalProjectText, '[DICA DO PROJETO GERAL]', [checklistHeading]),
    } satisfies GuideFinalProject,
  };
}

export const curriculumSource = parseGuide(learningGuide);
