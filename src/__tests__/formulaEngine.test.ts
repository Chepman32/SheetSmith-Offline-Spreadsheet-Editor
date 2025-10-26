/**
 * Formula Engine Tests
 */

import { FormulaEngine } from '@/engine/formula/formulaEngine';
import type { Cell } from '@/types';

describe('FormulaEngine', () => {
  let engine: FormulaEngine;

  beforeEach(() => {
    engine = new FormulaEngine();
  });

  describe('evaluate', () => {
    it('should evaluate simple arithmetic', () => {
      const cells = new Map<string, Cell>();
      const result = engine.evaluate('A1', '=2+2', cells);
      expect(result.value).toBe(4);
      expect(result.error).toBeUndefined();
    });

    it('should evaluate SUM function', () => {
      const cells = new Map<string, Cell>();
      cells.set('A1', { address: 'A1', value: 10 });
      cells.set('A2', { address: 'A2', value: 20 });
      cells.set('A3', { address: 'A3', value: 30 });

      const result = engine.evaluate('B1', '=SUM(10, 20, 30)', cells);
      expect(result.value).toBe(60);
    });

    it('should evaluate AVERAGE function', () => {
      const cells = new Map<string, Cell>();
      const result = engine.evaluate('A1', '=AVERAGE(10, 20, 30)', cells);
      expect(result.value).toBe(20);
    });

    it('should evaluate IF function', () => {
      const cells = new Map<string, Cell>();
      const resultTrue = engine.evaluate('A1', '=IF(true, 10, 20)', cells);
      expect(resultTrue.value).toBe(10);

      const resultFalse = engine.evaluate('A2', '=IF(false, 10, 20)', cells);
      expect(resultFalse.value).toBe(20);
    });

    it('should evaluate cell references', () => {
      const cells = new Map<string, Cell>();
      cells.set('A1', { address: 'A1', value: 10 });
      cells.set('A2', { address: 'A2', value: 20 });

      const result = engine.evaluate('A3', '=A1+A2', cells);
      expect(result.value).toBe(30);
    });

    it('should detect circular dependencies', () => {
      const cells = new Map<string, Cell>();
      engine.buildDependencyGraph('A1', '=A2');
      engine.buildDependencyGraph('A2', '=A1');

      const result = engine.evaluate('A1', '=A2', cells);
      expect(result.error).toBe('#CIRCULAR!');
    });
  });

  describe('buildDependencyGraph', () => {
    it('should extract cell references', () => {
      engine.buildDependencyGraph('A1', '=B1+C1');
      const dependents = engine.getDependents('B1');
      expect(dependents).toContain('A1');
    });

    it('should handle range references', () => {
      engine.buildDependencyGraph('A1', '=SUM(B1:B10)');
      const dependents = engine.getDependents('B1');
      expect(dependents).toContain('A1');
    });
  });

  describe('clear', () => {
    it('should clear dependency graph', () => {
      engine.buildDependencyGraph('A1', '=B1');
      engine.clear();
      const dependents = engine.getDependents('B1');
      expect(dependents).toEqual([]);
    });
  });
});
