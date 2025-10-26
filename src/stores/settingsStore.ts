/**
 * Settings store for app preferences
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { AppSettings } from '@/types';
import { ColorScheme } from '@/theme';

interface SettingsState extends AppSettings {
  // Actions
  setTheme: (theme: ColorScheme | 'auto') => void;
  setDynamicTypeSize: (size: AppSettings['dynamicTypeSize']) => void;
  toggleFormulaBar: () => void;
  toggleGridLines: () => void;
  toggleRowColumnHeaders: () => void;
  toggleAutoSave: () => void;
  setCalculationMode: (mode: 'automatic' | 'manual') => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  reset: () => void;
}

const defaultSettings: AppSettings = {
  theme: 'auto',
  dynamicTypeSize: 'medium',
  showFormulaBar: true,
  showGridLines: true,
  showRowColumnHeaders: true,
  autoSave: true,
  calculationMode: 'automatic',
  decimalSeparator: '.',
  thousandsSeparator: ',',
  dateFormat: 'MM/DD/YYYY',
  timeFormat: 'HH:mm:ss',
};

export const useSettingsStore = create<SettingsState>()(
  immer((set) => ({
    ...defaultSettings,

    setTheme: (theme) =>
      set((state) => {
        state.theme = theme;
      }),

    setDynamicTypeSize: (size) =>
      set((state) => {
        state.dynamicTypeSize = size;
      }),

    toggleFormulaBar: () =>
      set((state) => {
        state.showFormulaBar = !state.showFormulaBar;
      }),

    toggleGridLines: () =>
      set((state) => {
        state.showGridLines = !state.showGridLines;
      }),

    toggleRowColumnHeaders: () =>
      set((state) => {
        state.showRowColumnHeaders = !state.showRowColumnHeaders;
      }),

    toggleAutoSave: () =>
      set((state) => {
        state.autoSave = !state.autoSave;
      }),

    setCalculationMode: (mode) =>
      set((state) => {
        state.calculationMode = mode;
      }),

    updateSettings: (settings) =>
      set((state) => {
        Object.assign(state, settings);
      }),

    reset: () =>
      set((state) => {
        Object.assign(state, defaultSettings);
      }),
  }))
);
