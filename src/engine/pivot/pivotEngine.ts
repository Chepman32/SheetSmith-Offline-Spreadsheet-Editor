/**
 * Pivot Table Engine
 * Handles pivot table data aggregation and transformation
 */

import type { PivotTable, PivotValueField, Cell, CellValue } from '@/types';
import { getAddressesInRange } from '@/utils/cellUtils';

interface PivotData {
  rows: string[];
  columns: string[];
  values: Record<string, Record<string, number>>;
  grandTotal: number;
  rowTotals: Record<string, number>;
  columnTotals: Record<string, number>;
}

export class PivotEngine {
  /**
   * Generate pivot table data from source range
   */
  static generatePivotData(
    pivotTable: PivotTable,
    cells: Record<string, Cell>
  ): PivotData {
    // Get all cells in source range
    const addresses = getAddressesInRange(
      pivotTable.sourceRange.start,
      pivotTable.sourceRange.end
    );

    // Extract data from cells
    const sourceData: Record<string, CellValue>[] = [];
    const headers: string[] = [];

    // Assume first row contains headers
    const firstRowAddresses = addresses.filter((addr) => addr.endsWith('1'));
    firstRowAddresses.forEach((addr) => {
      const cell = cells[addr];
      if (cell) {
        headers.push(String(cell.value || ''));
      }
    });

    // Extract data rows
    const dataAddresses = addresses.filter((addr) => !addr.endsWith('1'));
    const rowCount = Math.max(
      ...dataAddresses.map((addr) => {
        const match = addr.match(/\d+$/);
        return match ? parseInt(match[0], 10) : 0;
      })
    );

    for (let row = 2; row <= rowCount; row++) {
      const rowData: Record<string, CellValue> = {};
      headers.forEach((header, colIndex) => {
        const addr = addresses.find((a) => {
          const addrRow = parseInt(a.match(/\d+$/)?.[0] || '0', 10);
          const addrCol = a.match(/^[A-Z]+/)?.[0];
          return addrRow === row && this.columnIndexToLetter(colIndex) === addrCol;
        });
        if (addr && cells[addr]) {
          rowData[header] = cells[addr].value;
        }
      });
      sourceData.push(rowData);
    }

    // Build pivot structure
    const pivotRows: Set<string> = new Set();
    const pivotCols: Set<string> = new Set();
    const pivotValues: Record<string, Record<string, number[]>> = {};

    sourceData.forEach((row) => {
      // Get row dimension value
      const rowValue = pivotTable.rowFields
        .map((field) => String(row[field] || ''))
        .join(' - ');

      // Get column dimension value
      const colValue = pivotTable.columnFields
        .map((field) => String(row[field] || ''))
        .join(' - ');

      pivotRows.add(rowValue);
      pivotCols.add(colValue);

      // Initialize nested structure
      if (!pivotValues[rowValue]) {
        pivotValues[rowValue] = {};
      }
      if (!pivotValues[rowValue][colValue]) {
        pivotValues[rowValue][colValue] = [];
      }

      // Collect values for aggregation
      pivotTable.valueFields.forEach((valueField) => {
        const value = Number(row[valueField.field]) || 0;
        pivotValues[rowValue][colValue].push(value);
      });
    });

    // Aggregate values
    const aggregatedValues: Record<string, Record<string, number>> = {};
    const rowTotals: Record<string, number> = {};
    const columnTotals: Record<string, number> = {};
    let grandTotal = 0;

    Array.from(pivotRows).forEach((rowValue) => {
      aggregatedValues[rowValue] = {};
      rowTotals[rowValue] = 0;

      Array.from(pivotCols).forEach((colValue) => {
        const values = pivotValues[rowValue]?.[colValue] || [];
        const aggregated = this.aggregateValues(
          values,
          pivotTable.valueFields[0]?.aggregation || 'sum'
        );

        aggregatedValues[rowValue][colValue] = aggregated;
        rowTotals[rowValue] += aggregated;
        columnTotals[colValue] = (columnTotals[colValue] || 0) + aggregated;
        grandTotal += aggregated;
      });
    });

    return {
      rows: Array.from(pivotRows),
      columns: Array.from(pivotCols),
      values: aggregatedValues,
      grandTotal,
      rowTotals,
      columnTotals,
    };
  }

  /**
   * Aggregate values based on aggregation type
   */
  private static aggregateValues(
    values: number[],
    aggregation: 'sum' | 'average' | 'count' | 'min' | 'max' | 'countNumbers' | 'stdDev'
  ): number {
    if (values.length === 0) return 0;

    switch (aggregation) {
      case 'sum':
        return values.reduce((sum, val) => sum + val, 0);

      case 'average':
        return values.reduce((sum, val) => sum + val, 0) / values.length;

      case 'count':
        return values.length;

      case 'countNumbers':
        return values.filter((v) => typeof v === 'number' && !isNaN(v)).length;

      case 'min':
        return Math.min(...values);

      case 'max':
        return Math.max(...values);

      case 'stdDev': {
        const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
        const variance =
          values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
      }

      default:
        return values.reduce((sum, val) => sum + val, 0);
    }
  }

  /**
   * Helper to convert column index to letter
   */
  private static columnIndexToLetter(index: number): string {
    let column = '';
    let temp = index + 1;

    while (temp > 0) {
      const remainder = (temp - 1) % 26;
      column = String.fromCharCode(65 + remainder) + column;
      temp = Math.floor((temp - 1) / 26);
    }

    return column;
  }

  /**
   * Format pivot table as 2D array for rendering
   */
  static formatPivotTable(pivotData: PivotData): (string | number)[][] {
    const result: (string | number)[][] = [];

    // Header row
    const headerRow: (string | number)[] = [''];
    headerRow.push(...pivotData.columns);
    headerRow.push('Total');
    result.push(headerRow);

    // Data rows
    pivotData.rows.forEach((rowValue) => {
      const row: (string | number)[] = [rowValue];
      pivotData.columns.forEach((colValue) => {
        row.push(pivotData.values[rowValue]?.[colValue] || 0);
      });
      row.push(pivotData.rowTotals[rowValue] || 0);
      result.push(row);
    });

    // Total row
    const totalRow: (string | number)[] = ['Total'];
    pivotData.columns.forEach((colValue) => {
      totalRow.push(pivotData.columnTotals[colValue] || 0);
    });
    totalRow.push(pivotData.grandTotal);
    result.push(totalRow);

    return result;
  }
}
