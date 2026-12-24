import { describe, expect, it } from 'vitest';
import { canOpenLesson, levelProgress, levels, lessons, megaProject, totalLessons, validateResult } from '../lib/learning';
describe('progressão da aventura', () => {
 it('mantém oito níveis, mini-projetos e o mega projeto final em sequência', () => { expect(levels).toHaveLength(8); expect(totalLessons).toBe(98); expect(lessons.map(l => l.id)).toEqual(Array.from({length:98}, (_, i) => i+1)); expect(megaProject.id).toBe(98); expect(megaProject.megaProject).toBe(true); });
 it('não libera a próxima fase antes de concluir a anterior', () => { expect(canOpenLesson(2, [])).toBe(false); expect(canOpenLesson(2, [1])).toBe(true); });
 it('só libera o próximo nível depois do mini-projeto', () => { expect(canOpenLesson(12, Array.from({length:10}, (_,i)=>i+1))).toBe(false); expect(canOpenLesson(12, Array.from({length:11},(_,i)=>i+1))).toBe(true); });
 it('só libera o mega projeto após concluir os oito níveis', () => { expect(canOpenLesson(megaProject.id, Array.from({length:96},(_,i)=>i+1))).toBe(false); expect(canOpenLesson(megaProject.id, Array.from({length:97},(_,i)=>i+1))).toBe(true); });
 it('conta progresso sem duplicar fases', () => { expect(levelProgress(1,[1,1,2])).toEqual({done:2,total:11}); });
 it('usa teoria, desafios, dicas e projetos do guia fornecido', () => {
  expect(lessons[0]?.theory).toContain('JavaScript é uma linguagem de programação');
  expect(lessons[0]?.challenge).toContain('Mostre no console três mensagens');
  expect(lessons[0]?.hint).toContain('Diferencie o papel de HTML, CSS e JavaScript');
  expect(lessons[10]?.challenge).toContain('Crie uma calculadora executada no navegador');
  expect(lessons[10]?.hint).toContain('primeiro garanta que consegue ler e converter');
  expect(megaProject.challenge).toContain('REQUISITOS FUNCIONAIS');
  expect(megaProject.hint).toContain('Comece com uma única tela e três aulas fictícias');
 });
 it('valida o resultado e o conceito do desafio', () => { const lesson = lessons[1]!; expect(validateResult(lesson,'const moedas=100; let bonus=50; console.log(moedas+bonus);','150')).toBe(true); expect(validateResult(lesson,'console.log(150);','150')).toBe(false); expect(validateResult(lesson,'let x=5;console.log(x);','5')).toBe(false); });
 it('não aceita imprimir diretamente um valor fixo como solução', () => { const lesson = lessons[0]!; expect(validateResult(lesson,'console.log("Olá, aventureiro!");','Olá, aventureiro!')).toBe(false); });
});
