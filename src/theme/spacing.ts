/**
 * Spacing tokens for SheetSmith
 * 8pt grid system
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

export const hitSlop = {
  default: { top: 8, bottom: 8, left: 8, right: 8 },
  large: { top: 16, bottom: 16, left: 16, right: 16 },
  small: { top: 4, bottom: 4, left: 4, right: 4 },
} as const;

export const elevation = {
  none: 0,
  sm: 2,
  md: 4,
  lg: 8,
  xl: 16,
} as const;

export const gridSizes = {
  cellWidth: 100,
  cellHeight: 32,
  headerHeight: 40,
  rowHeaderWidth: 48,
  formulaBarHeight: 48,
} as const;

export type SpacingKey = keyof typeof spacing;
export type BorderRadiusKey = keyof typeof borderRadius;
export type ElevationKey = keyof typeof elevation;
