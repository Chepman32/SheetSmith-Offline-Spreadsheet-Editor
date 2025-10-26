/**
 * Workbook store using Zustand
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Workbook, Sheet } from '@/types';

interface WorkbookState {
  workbooks: Workbook[];
  currentWorkbook: Workbook | null;
  currentSheet: Sheet | null;
  loading: boolean;
  error: string | null;

  // Actions
  setWorkbooks: (workbooks: Workbook[]) => void;
  addWorkbook: (workbook: Workbook) => void;
  updateWorkbook: (id: string, updates: Partial<Workbook>) => void;
  deleteWorkbook: (id: string) => void;
  setCurrentWorkbook: (workbook: Workbook | null) => void;
  setCurrentSheet: (sheet: Sheet | null) => void;
  addSheet: (workbookId: string, sheet: Sheet) => void;
  updateSheet: (workbookId: string, sheetId: string, updates: Partial<Sheet>) => void;
  deleteSheet: (workbookId: string, sheetId: string) => void;
  reorderSheets: (workbookId: string, fromIndex: number, toIndex: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useWorkbookStore = create<WorkbookState>()(
  immer((set) => ({
    workbooks: [],
    currentWorkbook: null,
    currentSheet: null,
    loading: false,
    error: null,

    setWorkbooks: (workbooks) =>
      set((state) => {
        state.workbooks = workbooks;
      }),

    addWorkbook: (workbook) =>
      set((state) => {
        state.workbooks.push(workbook);
      }),

    updateWorkbook: (id, updates) =>
      set((state) => {
        const index = state.workbooks.findIndex((wb) => wb.id === id);
        if (index !== -1) {
          state.workbooks[index] = { ...state.workbooks[index], ...updates };
        }
        if (state.currentWorkbook?.id === id) {
          state.currentWorkbook = { ...state.currentWorkbook, ...updates };
        }
      }),

    deleteWorkbook: (id) =>
      set((state) => {
        state.workbooks = state.workbooks.filter((wb) => wb.id !== id);
        if (state.currentWorkbook?.id === id) {
          state.currentWorkbook = null;
          state.currentSheet = null;
        }
      }),

    setCurrentWorkbook: (workbook) =>
      set((state) => {
        state.currentWorkbook = workbook;
        state.currentSheet = workbook?.sheets[0] || null;
      }),

    setCurrentSheet: (sheet) =>
      set((state) => {
        state.currentSheet = sheet;
      }),

    addSheet: (workbookId, sheet) =>
      set((state) => {
        const workbook = state.workbooks.find((wb) => wb.id === workbookId);
        if (workbook) {
          workbook.sheets.push(sheet);
        }
        if (state.currentWorkbook?.id === workbookId) {
          state.currentWorkbook.sheets.push(sheet);
        }
      }),

    updateSheet: (workbookId, sheetId, updates) =>
      set((state) => {
        const workbook = state.workbooks.find((wb) => wb.id === workbookId);
        if (workbook) {
          const sheet = workbook.sheets.find((s) => s.id === sheetId);
          if (sheet) {
            Object.assign(sheet, updates);
          }
        }
        if (state.currentWorkbook?.id === workbookId) {
          const sheet = state.currentWorkbook.sheets.find((s) => s.id === sheetId);
          if (sheet) {
            Object.assign(sheet, updates);
          }
        }
        if (state.currentSheet?.id === sheetId) {
          Object.assign(state.currentSheet, updates);
        }
      }),

    deleteSheet: (workbookId, sheetId) =>
      set((state) => {
        const workbook = state.workbooks.find((wb) => wb.id === workbookId);
        if (workbook) {
          workbook.sheets = workbook.sheets.filter((s) => s.id !== sheetId);
        }
        if (state.currentWorkbook?.id === workbookId) {
          state.currentWorkbook.sheets = state.currentWorkbook.sheets.filter((s) => s.id !== sheetId);
          if (state.currentSheet?.id === sheetId) {
            state.currentSheet = state.currentWorkbook.sheets[0] || null;
          }
        }
      }),

    reorderSheets: (workbookId, fromIndex, toIndex) =>
      set((state) => {
        const workbook = state.workbooks.find((wb) => wb.id === workbookId);
        if (workbook) {
          const [removed] = workbook.sheets.splice(fromIndex, 1);
          workbook.sheets.splice(toIndex, 0, removed);
          workbook.sheets.forEach((sheet, index) => {
            sheet.index = index;
          });
        }
        if (state.currentWorkbook?.id === workbookId) {
          const [removed] = state.currentWorkbook.sheets.splice(fromIndex, 1);
          state.currentWorkbook.sheets.splice(toIndex, 0, removed);
          state.currentWorkbook.sheets.forEach((sheet, index) => {
            sheet.index = index;
          });
        }
      }),

    setLoading: (loading) =>
      set((state) => {
        state.loading = loading;
      }),

    setError: (error) =>
      set((state) => {
        state.error = error;
      }),
  }))
);
