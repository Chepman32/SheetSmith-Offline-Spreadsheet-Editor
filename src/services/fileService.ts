/**
 * File Service for XLSX and CSV import/export
 */

import XLSX from 'xlsx';
import Papa from 'papaparse';
import RNFS from 'react-native-fs';
import type { Workbook, Sheet, Cell } from '@/types';
import { toCellAddress, generateId } from '@/utils/cellUtils';

export class FileService {
  /**
   * Import XLSX file
   */
  static async importXLSX(filePath: string): Promise<Workbook> {
    try {
      // Read file as base64
      const fileContent = await RNFS.readFile(filePath, 'base64');

      // Parse XLSX
      const workbook = XLSX.read(fileContent, { type: 'base64' });

      // Convert to our workbook format
      const now = new Date().toISOString();
      const sheets: Sheet[] = [];

      workbook.SheetNames.forEach((sheetName, index) => {
        const worksheet = workbook.Sheets[sheetName];
        const cells: Record<string, Cell> = {};

        // Get range
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');

        // Extract cells
        for (let row = range.s.r; row <= range.e.r; row++) {
          for (let col = range.s.c; col <= range.e.c; col++) {
            const cellAddress = toCellAddress(row, col);
            const xlsxAddress = XLSX.utils.encode_cell({ r: row, c: col });
            const xlsxCell = worksheet[xlsxAddress];

            if (xlsxCell) {
              const cell: Cell = {
                address: cellAddress,
                value: xlsxCell.v,
                formula: xlsxCell.f,
              };

              // Add formatting if present
              if (xlsxCell.s) {
                cell.format = {
                  bold: xlsxCell.s.font?.bold,
                  italic: xlsxCell.s.font?.italic,
                  underline: xlsxCell.s.font?.underline,
                  fontColor: xlsxCell.s.font?.color?.rgb,
                  backgroundColor: xlsxCell.s.fill?.fgColor?.rgb,
                  horizontalAlign: xlsxCell.s.alignment?.horizontal,
                  verticalAlign: xlsxCell.s.alignment?.vertical,
                };
              }

              cells[cellAddress] = cell;
            }
          }
        }

        const sheet: Sheet = {
          id: generateId(),
          workbookId: '',
          name: sheetName,
          index,
          cells,
          rowCount: range.e.r + 1,
          columnCount: range.e.c + 1,
        };

        sheets.push(sheet);
      });

      const importedWorkbook: Workbook = {
        id: generateId(),
        name: filePath.split('/').pop()?.replace('.xlsx', '') || 'Imported Workbook',
        createdAt: now,
        updatedAt: now,
        sheets,
      };

      // Update workbookId for all sheets
      importedWorkbook.sheets.forEach((sheet) => {
        sheet.workbookId = importedWorkbook.id;
      });

      return importedWorkbook;
    } catch (error) {
      console.error('XLSX import error:', error);
      throw new Error(`Failed to import XLSX: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Export workbook to XLSX
   */
  static async exportXLSX(workbook: Workbook, filePath: string): Promise<void> {
    try {
      const xlsxWorkbook = XLSX.utils.book_new();

      workbook.sheets.forEach((sheet) => {
        const worksheetData: any[][] = [];
        const maxRow = sheet.rowCount;
        const maxCol = sheet.columnCount;

        // Initialize empty grid
        for (let row = 0; row < maxRow; row++) {
          worksheetData[row] = new Array(maxCol).fill(null);
        }

        // Fill with cell data
        Object.values(sheet.cells).forEach((cell) => {
          const addr = cell.address.match(/([A-Z]+)(\d+)/);
          if (addr) {
            const col = addr[1].split('').reduce((acc, char) => acc * 26 + char.charCodeAt(0) - 64, 0) - 1;
            const row = parseInt(addr[2], 10) - 1;

            if (row < maxRow && col < maxCol) {
              worksheetData[row][col] = cell.value;
            }
          }
        });

        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

        // Add formulas
        Object.values(sheet.cells).forEach((cell) => {
          if (cell.formula) {
            const addr = cell.address.match(/([A-Z]+)(\d+)/);
            if (addr) {
              const col = addr[1].split('').reduce((acc, char) => acc * 26 + char.charCodeAt(0) - 64, 0) - 1;
              const row = parseInt(addr[2], 10) - 1;
              const xlsxAddress = XLSX.utils.encode_cell({ r: row, c: col });
              if (worksheet[xlsxAddress]) {
                worksheet[xlsxAddress].f = cell.formula;
              }
            }
          }
        });

        XLSX.utils.book_append_sheet(xlsxWorkbook, worksheet, sheet.name);
      });

      // Write file
      const wbout = XLSX.write(xlsxWorkbook, { type: 'base64', bookType: 'xlsx' });
      await RNFS.writeFile(filePath, wbout, 'base64');
    } catch (error) {
      console.error('XLSX export error:', error);
      throw new Error(`Failed to export XLSX: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Import CSV file
   */
  static async importCSV(filePath: string): Promise<Sheet> {
    try {
      const fileContent = await RNFS.readFile(filePath, 'utf8');

      const parseResult = Papa.parse(fileContent, {
        delimiter: ',',
        skipEmptyLines: true,
      });

      const cells: Record<string, Cell> = {};
      const data = parseResult.data as string[][];

      data.forEach((row, rowIndex) => {
        row.forEach((value, colIndex) => {
          if (value && value.trim()) {
            const address = toCellAddress(rowIndex, colIndex);
            cells[address] = {
              address,
              value: value.trim(),
            };
          }
        });
      });

      const sheet: Sheet = {
        id: generateId(),
        workbookId: '',
        name: filePath.split('/').pop()?.replace('.csv', '') || 'Imported Sheet',
        index: 0,
        cells,
        rowCount: data.length,
        columnCount: Math.max(...data.map((row) => row.length)),
      };

      return sheet;
    } catch (error) {
      console.error('CSV import error:', error);
      throw new Error(`Failed to import CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Export sheet to CSV
   */
  static async exportCSV(sheet: Sheet, filePath: string): Promise<void> {
    try {
      const data: string[][] = [];
      const maxRow = sheet.rowCount;
      const maxCol = sheet.columnCount;

      // Initialize empty grid
      for (let row = 0; row < maxRow; row++) {
        data[row] = new Array(maxCol).fill('');
      }

      // Fill with cell data
      Object.values(sheet.cells).forEach((cell) => {
        const addr = cell.address.match(/([A-Z]+)(\d+)/);
        if (addr) {
          const col = addr[1].split('').reduce((acc, char) => acc * 26 + char.charCodeAt(0) - 64, 0) - 1;
          const row = parseInt(addr[2], 10) - 1;

          if (row < maxRow && col < maxCol) {
            data[row][col] = String(cell.value || '');
          }
        }
      });

      const csv = Papa.unparse(data);
      await RNFS.writeFile(filePath, csv, 'utf8');
    } catch (error) {
      console.error('CSV export error:', error);
      throw new Error(`Failed to export CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Import TSV file
   */
  static async importTSV(filePath: string): Promise<Sheet> {
    try {
      const fileContent = await RNFS.readFile(filePath, 'utf8');

      const parseResult = Papa.parse(fileContent, {
        delimiter: '\t',
        skipEmptyLines: true,
      });

      const cells: Record<string, Cell> = {};
      const data = parseResult.data as string[][];

      data.forEach((row, rowIndex) => {
        row.forEach((value, colIndex) => {
          if (value && value.trim()) {
            const address = toCellAddress(rowIndex, colIndex);
            cells[address] = {
              address,
              value: value.trim(),
            };
          }
        });
      });

      const sheet: Sheet = {
        id: generateId(),
        workbookId: '',
        name: filePath.split('/').pop()?.replace('.tsv', '') || 'Imported Sheet',
        index: 0,
        cells,
        rowCount: data.length,
        columnCount: Math.max(...data.map((row) => row.length)),
      };

      return sheet;
    } catch (error) {
      console.error('TSV import error:', error);
      throw new Error(`Failed to import TSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Export sheet to TSV
   */
  static async exportTSV(sheet: Sheet, filePath: string): Promise<void> {
    try {
      const data: string[][] = [];
      const maxRow = sheet.rowCount;
      const maxCol = sheet.columnCount;

      // Initialize empty grid
      for (let row = 0; row < maxRow; row++) {
        data[row] = new Array(maxCol).fill('');
      }

      // Fill with cell data
      Object.values(sheet.cells).forEach((cell) => {
        const addr = cell.address.match(/([A-Z]+)(\d+)/);
        if (addr) {
          const col = addr[1].split('').reduce((acc, char) => acc * 26 + char.charCodeAt(0) - 64, 0) - 1;
          const row = parseInt(addr[2], 10) - 1;

          if (row < maxRow && col < maxCol) {
            data[row][col] = String(cell.value || '');
          }
        }
      });

      const tsv = Papa.unparse(data, { delimiter: '\t' });
      await RNFS.writeFile(filePath, tsv, 'utf8');
    } catch (error) {
      console.error('TSV export error:', error);
      throw new Error(`Failed to export TSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
