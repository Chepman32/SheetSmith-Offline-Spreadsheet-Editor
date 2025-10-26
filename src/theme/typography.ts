/**
 * Typography tokens for SheetSmith
 * SF Pro Text/Display with dynamic type scaling
 */

import { Platform, TextStyle } from 'react-native';

const fontFamily = Platform.select({
  ios: {
    regular: 'SF Pro Text',
    medium: 'SF Pro Text',
    semibold: 'SF Pro Text',
    bold: 'SF Pro Text',
    display: 'SF Pro Display',
  },
  default: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
    display: 'System',
  },
});

export const typography = {
  // Large titles
  largeTitle: {
    fontFamily: fontFamily?.display,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700' as TextStyle['fontWeight'],
    letterSpacing: 0.37,
  },
  title1: {
    fontFamily: fontFamily?.display,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as TextStyle['fontWeight'],
    letterSpacing: 0.36,
  },
  title2: {
    fontFamily: fontFamily?.display,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as TextStyle['fontWeight'],
    letterSpacing: 0.35,
  },
  title3: {
    fontFamily: fontFamily?.display,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: 0.38,
  },

  // Headlines
  headline: {
    fontFamily: fontFamily?.semibold,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.41,
  },

  // Body
  body: {
    fontFamily: fontFamily?.regular,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: -0.41,
  },
  bodyEmphasized: {
    fontFamily: fontFamily?.semibold,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.41,
  },

  // Callout
  callout: {
    fontFamily: fontFamily?.regular,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: -0.32,
  },
  calloutEmphasized: {
    fontFamily: fontFamily?.semibold,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.32,
  },

  // Subheadline
  subheadline: {
    fontFamily: fontFamily?.regular,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: -0.24,
  },
  subheadlineEmphasized: {
    fontFamily: fontFamily?.semibold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.24,
  },

  // Footnote
  footnote: {
    fontFamily: fontFamily?.regular,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: -0.08,
  },
  footnoteEmphasized: {
    fontFamily: fontFamily?.semibold,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: -0.08,
  },

  // Caption
  caption1: {
    fontFamily: fontFamily?.regular,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: 0,
  },
  caption1Emphasized: {
    fontFamily: fontFamily?.medium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as TextStyle['fontWeight'],
    letterSpacing: 0,
  },
  caption2: {
    fontFamily: fontFamily?.regular,
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: 0.07,
  },
  caption2Emphasized: {
    fontFamily: fontFamily?.semibold,
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '600' as TextStyle['fontWeight'],
    letterSpacing: 0.07,
  },

  // Monospace (for formulas and cell content)
  mono: {
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: 0,
  },
  monoSmall: {
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as TextStyle['fontWeight'],
    letterSpacing: 0,
  },
} as const;

export type TypographyVariant = keyof typeof typography;

// Dynamic type scaling multipliers
export const dynamicTypeMultipliers = {
  extraSmall: 0.8,
  small: 0.9,
  medium: 1.0,
  large: 1.1,
  extraLarge: 1.2,
  extraExtraLarge: 1.3,
  extraExtraExtraLarge: 1.4,
} as const;

export type DynamicTypeSize = keyof typeof dynamicTypeMultipliers;
