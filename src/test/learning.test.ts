import { describe, expect, it } from 'vitest';
import { canOpenLesson, levelProgress, levels, lessons, totalLessons, validateResult } from '../lib/learning';
describe('progressão da aventura', () => {
 it('mantém oito níveis e todas as fases em sequência', () => { expect(levels).toHaveLength(8); expect(totalLessons).toBe(97); expect(lessons.map(l => l.id)).toEqual(Array.from({length:97}, (_, i) => i+1)); });
 it('não libera a próxima fase antes de concluir a anterior', () => { expect(canOpenLesson(2, [])).toBe(false); expect(canOpenLesson(2, [1])).toBe(true); });
 it('só libera o próximo nível depois do mini-projeto', () => { expect(canOpenLesson(12, Array.from({length:10}, (_,i)=>i+1))).toBe(false); expect(canOpenLesson(12, Array.from({length:11},(_,i)=>i+1))).toBe(true); });
 it('conta progresso sem duplicar fases', () => { expect(levelProgress(1,[1,1,2])).toEqual({done:2,total:11}); });
 it('valida o resultado e o conceito do desafio', () => { const lesson = lessons[1]!; expect(validateResult(lesson,'const moedas=100; let bonus=50; console.log(moedas+bonus);','150')).toBe(true); expect(validateResult(lesson,'console.log(150);','150')).toBe(false); expect(validateResult(lesson,'let x=5;console.log(x);','5')).toBe(false); });
});
