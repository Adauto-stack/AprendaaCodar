import learningGuide from '../../Instrucoes/guia_javascript_8_niveis_completo.txt?raw';

export type GuideLesson = {
  title: string;
  theory: string;
  challenge: string;
  hint: string;
};

export type GuideProject = {
  title: string;
  objective: string;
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
  hint: string;
};

function normalizeText(text: string) {
  return text
    .replace(/^\s*[-=#]{3,}\s*$/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSection(text: string, startMarker: string, endMarker: string) {
  const start = text.indexOf(startMarker);
  if (start < 0) {
    throw new Error(`O guia não contém a seção "${startMarker}".`);
  }

  const contentStart = start + startMarker.length;
  const end = text.indexOf(endMarker, contentStart);
  if (end < 0) {
    throw new Error(`O guia não contém a seção seguinte "${endMarker}".`);
  }

  const content = normalizeText(text.slice(contentStart, end));
  if (!content) {
    throw new Error(`A seção "${startMarker}" está vazia no guia.`);
  }

  return content;
}

function extractSectionToEnd(text: string, startMarker: string) {
  const start = text.indexOf(startMarker);
  if (start < 0) {
    throw new Error(`O guia não contém a seção "${startMarker}".`);
  }

  const content = normalizeText(text.slice(start + startMarker.length));
  if (!content) {
    throw new Error(`A seção "${startMarker}" está vazia no guia.`);
  }

  return content;
}

function parseLevel(
  source: string,
  id: number,
  title: string,
  start: number,
  end: number,
): GuideLevel {
  const text = source.slice(start, end);
  const lessonMatches = [...text.matchAll(/^[ \t]*AULA[ \t]+(\d+)[ \t]+—[ \t]+([^\r\n]+)[ \t]*$/gm)];
  const projectMatch = /MINI-PROJETO DO NÍVEL:[ \t]*([^\r\n]+)/.exec(text);

  if (!lessonMatches.length || !projectMatch || projectMatch.index === undefined) {
    throw new Error(`O nível ${id} está sem aulas ou mini-projeto no guia.`);
  }

  const lessons = lessonMatches.map((match, index) => {
    const headingStart = match.index;
    const contentStart = headingStart + match[0].length;
    const nextLessonStart = lessonMatches[index + 1]?.index ?? projectMatch.index;
    const lessonText = text.slice(contentStart, nextLessonStart);

    return {
      title: match[2]!.trim(),
      theory: extractSection(lessonText, '[1. TEORIA]', '[2. DEMONSTRAÇÃO PRÁTICA]'),
      challenge: extractSection(lessonText, '[3. DESAFIO]', '[4. DICA]'),
      hint: extractSectionToEnd(lessonText, '[4. DICA]'),
    };
  });

  const projectText = text.slice(projectMatch.index);
  const overviewStart = text.indexOf('CONTEÚDO DO NÍVEL');
  const firstLessonStart = lessonMatches[0]!.index;
  const overview =
    overviewStart < 0
      ? ''
      : normalizeText(text.slice(overviewStart + 'CONTEÚDO DO NÍVEL'.length, firstLessonStart));

  return {
    id,
    title: title.trim(),
    overview,
    lessons,
    project: {
      title: projectMatch[1]!.trim(),
      objective: extractSection(projectText, '[OBJETIVO]', '[DICA DO MINI-PROJETO]'),
      hint: extractSectionToEnd(projectText, '[DICA DO MINI-PROJETO]'),
    },
  };
}

function parseGuide(source: string) {
  const levelMatches = [...source.matchAll(/^NÍVEL[ \t]+(\d+)[ \t]+—[ \t]+([^\r\n]+)$/gm)];
  const finalProjectMatch = /^PROJETO GERAL[ \t]+—/m.exec(source);

  if (!levelMatches.length || finalProjectMatch?.index === undefined) {
    throw new Error('O guia precisa conter os níveis e o projeto geral.');
  }

  const levels = levelMatches.map((match, index) => {
    const start = match.index;
    const nextLevelStart = levelMatches[index + 1]?.index ?? finalProjectMatch.index;
    return parseLevel(source, Number(match[1]), match[2]!, start, nextLevelStart);
  });

  const finalProjectText = source.slice(finalProjectMatch.index);
  const checklistMarker = 'CHECKLIST — PREPARAÇÃO PARA TYPESCRIPT';

  return {
    levels,
    finalProject: {
      objective: extractSection(finalProjectText, '[OBJETIVO]', '[ESPECIFICAÇÃO E ETAPAS]'),
      specification: extractSection(finalProjectText, '[ESPECIFICAÇÃO E ETAPAS]', checklistMarker),
      hint: extractSection(finalProjectText, 'DICA DO PROJETO GERAL', checklistMarker),
    } satisfies GuideFinalProject,
  };
}

export const curriculumSource = parseGuide(learningGuide);
