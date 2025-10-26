/**
 * Color tokens for SheetSmith
 * Accessible palette with light/dark variants
 */

export const colors = {
  light: {
    // Primary colors
    primary: '#007AFF',
    primaryDark: '#0051D5',
    primaryLight: '#4DA3FF',

    // Secondary colors
    secondary: '#5856D6',
    secondaryDark: '#3634A3',
    secondaryLight: '#8E8CD8',

    // Background
    background: '#FFFFFF',
    backgroundSecondary: '#F2F2F7',
    backgroundTertiary: '#FFFFFF',

    // Surface
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    surfaceOverlay: 'rgba(0, 0, 0, 0.1)',

    // Text
    text: '#000000',
    textSecondary: '#3C3C43',
    textTertiary: '#3C3C4399',
    textPlaceholder: '#3C3C434C',

    // Borders
    border: '#C6C6C8',
    borderLight: '#E5E5EA',
    borderDark: '#8E8E93',

    // Semantic colors
    success: '#34C759',
    successDark: '#248A3D',
    successLight: '#6EDB85',

    warning: '#FF9500',
    warningDark: '#C75900',
    warningLight: '#FFB340',

    error: '#FF3B30',
    errorDark: '#D70015',
    errorLight: '#FF6961',

    info: '#5AC8FA',
    infoDark: '#0071E3',
    infoLight: '#8FD8FB',

    // Special
    shadow: 'rgba(0, 0, 0, 0.1)',
    overlay: 'rgba(0, 0, 0, 0.4)',

    // Grid specific
    gridLine: '#E5E5EA',
    gridHeader: '#F2F2F7',
    cellSelected: '#007AFF15',
    cellEditing: '#007AFF25',
    cellHighlight: '#FFEB3B25',
  },
  dark: {
    // Primary colors
    primary: '#0A84FF',
    primaryDark: '#0051D5',
    primaryLight: '#409CFF',

    // Secondary colors
    secondary: '#5E5CE6',
    secondaryDark: '#3634A3',
    secondaryLight: '#7D7AFF',

    // Background
    background: '#000000',
    backgroundSecondary: '#1C1C1E',
    backgroundTertiary: '#2C2C2E',

    // Surface
    surface: '#1C1C1E',
    surfaceElevated: '#2C2C2E',
    surfaceOverlay: 'rgba(255, 255, 255, 0.1)',

    // Text
    text: '#FFFFFF',
    textSecondary: '#EBEBF5',
    textTertiary: '#EBEBF599',
    textPlaceholder: '#EBEBF54C',

    // Borders
    border: '#38383A',
    borderLight: '#48484A',
    borderDark: '#2C2C2E',

    // Semantic colors
    success: '#32D74B',
    successDark: '#248A3D',
    successLight: '#64E986',

    warning: '#FF9F0A',
    warningDark: '#C75900',
    warningLight: '#FFB340',

    error: '#FF453A',
    errorDark: '#D70015',
    errorLight: '#FF6961',

    info: '#64D2FF',
    infoDark: '#0071E3',
    infoLight: '#8FD8FB',

    // Special
    shadow: 'rgba(0, 0, 0, 0.3)',
    overlay: 'rgba(0, 0, 0, 0.6)',

    // Grid specific
    gridLine: '#38383A',
    gridHeader: '#2C2C2E',
    cellSelected: '#0A84FF25',
    cellEditing: '#0A84FF35',
    cellHighlight: '#FFEB3B35',
  },
} as const;

export type ColorScheme = keyof typeof colors;
export type ColorToken = keyof typeof colors.light;
