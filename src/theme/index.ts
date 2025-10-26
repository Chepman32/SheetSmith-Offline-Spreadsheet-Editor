/**
 * Theme module - exports all design tokens
 */

export { colors, type ColorScheme, type ColorToken } from './colors';
export { typography, dynamicTypeMultipliers, type TypographyVariant, type DynamicTypeSize } from './typography';
export { spacing, borderRadius, hitSlop, elevation, gridSizes, type SpacingKey, type BorderRadiusKey, type ElevationKey } from './spacing';

import { colors } from './colors';
import { typography } from './typography';
import { spacing, borderRadius, elevation, gridSizes } from './spacing';

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
  gridSizes,
} as const;

export type Theme = typeof theme;
