/**
 * Grid store for managing cell data and selections
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Cell, CellFormat, CellRange } from '@/types';

interface Selection {
  start: { row: number; col: number };
  end: { row: number; col: number };
}

interface GridState {
  cells: Record<string, Cell>;
  selectedCell: { row: number; col: number } | null;
  selectedRange: Selection | null;
  editingCell: string | null;
  clipboardData: Cell[] | null;
  frozenRows: number;
  frozenColumns: number;
  scrollPosition: { x: number; y: number };
  zoom: number;

  // Actions
  setCells: (cells: Record<string, Cell>) => void;
  setCell: (address: string, cell: Cell) => void;
  updateCell: (address: string, updates: Partial<Cell>) => void;
  deleteCell: (address: string) => void;
  setCellFormat: (address: string, format: Partial<CellFormat>) => void;
  setSelectedCell: (row: number, col: number) => void;
  setSelectedRange: (selection: Selection | null) => void;
  setEditingCell: (address: string | null) => void;
  copy: () => void;
  cut: () => void;
  paste: (targetAddress: string) => void;
  setFrozenRows: (count: number) => void;
  setFrozenColumns: (count: number) => void;
  setScrollPosition: (x: number, y: number) => void;
  setZoom: (zoom: number) => void;
  clear: () => void;
}

export const useGridStore = create<GridState>()(
  immer((set, get) => ({
    cells: {},
    selectedCell: null,
    selectedRange: null,
    editingCell: null,
    clipboardData: null,
    frozenRows: 0,
    frozenColumns: 0,
    scrollPosition: { x: 0, y: 0 },
    zoom: 1.0,

    setCells: (cells) =>
      set((state) => {
        state.cells = cells;
      }),

    setCell: (address, cell) =>
      set((state) => {
        state.cells[address] = cell;
      }),

    updateCell: (address, updates) =>
      set((state) => {
        if (state.cells[address]) {
          state.cells[address] = { ...state.cells[address], ...updates };
        } else {
          state.cells[address] = {
            address,
            value: null,
            ...updates,
          } as Cell;
        }
      }),

    deleteCell: (address) =>
      set((state) => {
        delete state.cells[address];
      }),

    setCellFormat: (address, format) =>
      set((state) => {
        if (state.cells[address]) {
          state.cells[address].format = {
            ...state.cells[address].format,
            ...format,
          };
        }
      }),

    setSelectedCell: (row, col) =>
      set((state) => {
        state.selectedCell = { row, col };
        state.selectedRange = null;
      }),

    setSelectedRange: (selection) =>
      set((state) => {
        state.selectedRange = selection;
      }),

    setEditingCell: (address) =>
      set((state) => {
        state.editingCell = address;
      }),

    copy: () =>
      set((state) => {
        const { selectedCell, selectedRange, cells } = state;
        if (selectedRange) {
          const cellsToCopy: Cell[] = [];
          const { start, end } = selectedRange;
          for (let row = start.row; row <= end.row; row++) {
            for (let col = start.col; col <= end.col; col++) {
              const address = `${String.fromCharCode(65 + col)}${row + 1}`;
              if (cells[address]) {
                cellsToCopy.push(cells[address]);
              }
            }
          }
          state.clipboardData = cellsToCopy;
        } else if (selectedCell) {
          const address = `${String.fromCharCode(65 + selectedCell.col)}${selectedCell.row + 1}`;
          if (cells[address]) {
            state.clipboardData = [cells[address]];
          }
        }
      }),

    cut: () =>
      set((state) => {
        const { selectedCell, selectedRange, cells } = state;
        if (selectedRange) {
          const cellsToCopy: Cell[] = [];
          const { start, end } = selectedRange;
          for (let row = start.row; row <= end.row; row++) {
            for (let col = start.col; col <= end.col; col++) {
              const address = `${String.fromCharCode(65 + col)}${row + 1}`;
              if (cells[address]) {
                cellsToCopy.push(cells[address]);
                delete cells[address];
              }
            }
          }
          state.clipboardData = cellsToCopy;
        } else if (selectedCell) {
          const address = `${String.fromCharCode(65 + selectedCell.col)}${selectedCell.row + 1}`;
          if (cells[address]) {
            state.clipboardData = [cells[address]];
            delete cells[address];
          }
        }
      }),

    paste: (targetAddress) =>
      set((state) => {
        const { clipboardData } = state;
        if (clipboardData && clipboardData.length > 0) {
          // Simple paste implementation - can be enhanced for range pasting
          state.cells[targetAddress] = {
            ...clipboardData[0],
            address: targetAddress,
          };
        }
      }),

    setFrozenRows: (count) =>
      set((state) => {
        state.frozenRows = count;
      }),

    setFrozenColumns: (count) =>
      set((state) => {
        state.frozenColumns = count;
      }),

    setScrollPosition: (x, y) =>
      set((state) => {
        state.scrollPosition = { x, y };
      }),

    setZoom: (zoom) =>
      set((state) => {
        state.zoom = Math.max(0.5, Math.min(2.0, zoom));
      }),

    clear: () =>
      set((state) => {
        state.cells = {};
        state.selectedCell = null;
        state.selectedRange = null;
        state.editingCell = null;
        state.clipboardData = null;
      }),
  }))
);
