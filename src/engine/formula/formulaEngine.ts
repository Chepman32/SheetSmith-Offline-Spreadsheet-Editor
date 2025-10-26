/**
 * Formula engine for SheetSmith
 * Handles formula parsing, evaluation, and dependency tracking
 */

import type { Cell, CellValue, DependencyNode, CalculationResult } from '@/types';

export class FormulaEngine {
  private dependencyGraph: Map<string, DependencyNode> = new Map();
  private cells: Map<string, Cell> = new Map();

  /**
   * Parse a cell address like "A1" into row and column indices
   */
  private parseCellAddress(address: string): { row: number; col: number } | null {
    const match = address.match(/^([A-Z]+)(\d+)$/);
    if (!match) return null;

    const col = match[1].split('').reduce((acc, char) => acc * 26 + char.charCodeAt(0) - 64, 0) - 1;
    const row = parseInt(match[2], 10) - 1;

    return { row, col };
  }

  /**
   * Convert row and column indices to cell address
   */
  private toCellAddress(row: number, col: number): string {
    let colName = '';
    let c = col + 1;
    while (c > 0) {
      const remainder = (c - 1) % 26;
      colName = String.fromCharCode(65 + remainder) + colName;
      c = Math.floor((c - 1) / 26);
    }
    return `${colName}${row + 1}`;
  }

  /**
   * Extract cell references from a formula
   */
  private extractReferences(formula: string): Set<string> {
    const references = new Set<string>();
    // Match cell references like A1, B2, AA10, etc.
    const cellRefPattern = /([A-Z]+\d+)/g;
    // Match range references like A1:B10
    const rangePattern = /([A-Z]+\d+):([A-Z]+\d+)/g;

    // Extract range references
    let match;
    while ((match = rangePattern.exec(formula)) !== null) {
      const start = this.parseCellAddress(match[1]);
      const end = this.parseCellAddress(match[2]);

      if (start && end) {
        for (let row = start.row; row <= end.row; row++) {
          for (let col = start.col; col <= end.col; col++) {
            references.add(this.toCellAddress(row, col));
          }
        }
      }
    }

    // Extract individual cell references
    while ((match = cellRefPattern.exec(formula)) !== null) {
      const ref = match[1];
      // Skip if it's part of a range (already processed)
      if (!formula.includes(`${ref}:`)) {
        references.add(ref);
      }
    }

    return references;
  }

  /**
   * Build dependency graph for a cell
   */
  public buildDependencyGraph(address: string, formula: string): void {
    const dependencies = this.extractReferences(formula);

    // Create or update node
    const node: DependencyNode = this.dependencyGraph.get(address) || {
      address,
      formula,
      dependencies: new Set(),
      dependents: new Set(),
    };

    node.formula = formula;
    node.dependencies = dependencies;

    this.dependencyGraph.set(address, node);

    // Update dependents
    dependencies.forEach((dep) => {
      const depNode = this.dependencyGraph.get(dep) || {
        address: dep,
        formula: '',
        dependencies: new Set(),
        dependents: new Set(),
      };
      depNode.dependents.add(address);
      this.dependencyGraph.set(dep, depNode);
    });
  }

  /**
   * Check for circular dependencies
   */
  private hasCircularDependency(address: string, visited = new Set<string>()): boolean {
    if (visited.has(address)) return true;

    visited.add(address);
    const node = this.dependencyGraph.get(address);

    if (!node) return false;

    for (const dep of node.dependencies) {
      if (this.hasCircularDependency(dep, new Set(visited))) {
        return true;
      }
    }

    return false;
  }

  /**
   * Get cells that depend on a given cell
   */
  public getDependents(address: string): string[] {
    const node = this.dependencyGraph.get(address);
    return node ? Array.from(node.dependents) : [];
  }

  /**
   * Calculate topological order for recalculation
   */
  private getCalculationOrder(startAddress: string): string[] {
    const order: string[] = [];
    const visited = new Set<string>();

    const visit = (addr: string) => {
      if (visited.has(addr)) return;
      visited.add(addr);

      const node = this.dependencyGraph.get(addr);
      if (node) {
        node.dependencies.forEach(visit);
      }

      order.push(addr);
    };

    visit(startAddress);

    // Also visit all dependents
    const dependents = this.getDependents(startAddress);
    dependents.forEach(visit);

    return order;
  }

  /**
   * Evaluate a formula
   */
  public evaluate(address: string, formula: string, cells: Map<string, Cell>): CalculationResult {
    this.cells = cells;

    // Check for circular dependency
    if (this.hasCircularDependency(address)) {
      return { value: null, error: '#CIRCULAR!' };
    }

    try {
      // Remove leading '=' if present
      const expr = formula.startsWith('=') ? formula.slice(1) : formula;

      // Replace cell references with their values
      let processedExpr = expr;
      const references = this.extractReferences(expr);

      references.forEach((ref) => {
        const cell = cells.get(ref);
        const value = cell?.value ?? 0;
        const strValue = typeof value === 'number' ? value.toString() : `"${value}"`;
        processedExpr = processedExpr.replace(new RegExp(ref, 'g'), strValue);
      });

      // Evaluate the expression
      const result = this.evaluateExpression(processedExpr);

      return { value: result };
    } catch (error) {
      return {
        value: null,
        error: error instanceof Error ? `#ERROR! ${error.message}` : '#ERROR!',
      };
    }
  }

  /**
   * Simple expression evaluator (can be enhanced with a proper parser)
   */
  private evaluateExpression(expr: string): CellValue {
    // Handle function calls
    if (expr.includes('(')) {
      return this.evaluateFunction(expr);
    }

    // Handle arithmetic operations
    try {
      // eslint-disable-next-line no-eval
      const result = eval(expr);
      return result;
    } catch {
      return null;
    }
  }

  /**
   * Evaluate built-in functions
   */
  private evaluateFunction(expr: string): CellValue {
    const functionMatch = expr.match(/^([A-Z]+)\((.*)\)$/);
    if (!functionMatch) {
      throw new Error('Invalid function syntax');
    }

    const [, funcName, argsStr] = functionMatch;
    const args = this.parseArguments(argsStr);

    switch (funcName) {
      case 'SUM':
        return args.reduce((sum: number, val) => sum + (Number(val) || 0), 0);

      case 'AVERAGE':
        const numbers = args.filter((v) => typeof v === 'number' || !isNaN(Number(v)));
        const sum = numbers.reduce((s: number, v) => s + Number(v), 0);
        return numbers.length > 0 ? sum / numbers.length : 0;

      case 'COUNT':
        return args.filter((v) => v !== null && v !== '').length;

      case 'MIN':
        const numArray = args.map(Number).filter((n) => !isNaN(n));
        return numArray.length > 0 ? Math.min(...numArray) : 0;

      case 'MAX':
        const maxArray = args.map(Number).filter((n) => !isNaN(n));
        return maxArray.length > 0 ? Math.max(...maxArray) : 0;

      case 'IF':
        const condition = Boolean(args[0]);
        return condition ? args[1] : args[2] ?? null;

      case 'ROUND':
        const num = Number(args[0]) || 0;
        const decimals = Number(args[1]) || 0;
        return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);

      case 'ABS':
        return Math.abs(Number(args[0]) || 0);

      case 'SQRT':
        return Math.sqrt(Number(args[0]) || 0);

      case 'POWER':
        return Math.pow(Number(args[0]) || 0, Number(args[1]) || 0);

      case 'CONCATENATE':
        return args.map(String).join('');

      case 'UPPER':
        return String(args[0] || '').toUpperCase();

      case 'LOWER':
        return String(args[0] || '').toLowerCase();

      case 'LEN':
        return String(args[0] || '').length;

      default:
        throw new Error(`Unknown function: ${funcName}`);
    }
  }

  /**
   * Parse function arguments
   */
  private parseArguments(argsStr: string): CellValue[] {
    if (!argsStr.trim()) return [];

    const args: CellValue[] = [];
    let current = '';
    let depth = 0;
    let inString = false;

    for (let i = 0; i < argsStr.length; i++) {
      const char = argsStr[i];

      if (char === '"') {
        inString = !inString;
        current += char;
      } else if (!inString && char === '(') {
        depth++;
        current += char;
      } else if (!inString && char === ')') {
        depth--;
        current += char;
      } else if (!inString && char === ',' && depth === 0) {
        args.push(this.parseValue(current.trim()));
        current = '';
      } else {
        current += char;
      }
    }

    if (current.trim()) {
      args.push(this.parseValue(current.trim()));
    }

    return args;
  }

  /**
   * Parse a value (string, number, boolean)
   */
  private parseValue(value: string): CellValue {
    // String
    if (value.startsWith('"') && value.endsWith('"')) {
      return value.slice(1, -1);
    }

    // Boolean
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;

    // Number
    const num = parseFloat(value);
    if (!isNaN(num)) return num;

    // Cell reference or expression
    return this.evaluateExpression(value);
  }

  /**
   * Clear dependency graph
   */
  public clear(): void {
    this.dependencyGraph.clear();
    this.cells.clear();
  }
}

export const formulaEngine = new FormulaEngine();
