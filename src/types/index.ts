/**
 * Core types for SheetSmith
 */

export interface Workbook {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  sheets: Sheet[];
}

export interface Sheet {
  id: string;
  workbookId: string;
  name: string;
  index: number;
  cells: Record<string, Cell>;
  rowCount: number;
  columnCount: number;
  frozenRows?: number;
  frozenColumns?: number;
}

export interface Cell {
  address: string;
  value: CellValue;
  formula?: string;
  format?: CellFormat;
  validation?: CellValidation;
  comment?: string;
}

export type CellValue = string | number | boolean | Date | null;

export interface CellFormat {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  fontFamily?: string;
  fontSize?: number;
  fontColor?: string;
  backgroundColor?: string;
  horizontalAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  numberFormat?: string;
  borderTop?: BorderStyle;
  borderRight?: BorderStyle;
  borderBottom?: BorderStyle;
  borderLeft?: BorderStyle;
  conditionalFormats?: ConditionalFormat[];
}

export interface BorderStyle {
  style: 'thin' | 'medium' | 'thick' | 'dashed' | 'dotted' | 'double';
  color: string;
}

export interface ConditionalFormat {
  id: string;
  type: 'cellValue' | 'formula' | 'colorScale' | 'dataBar' | 'iconSet';
  rule: ConditionalFormatRule;
  format: Partial<CellFormat>;
}

export interface ConditionalFormatRule {
  operator?: 'equal' | 'notEqual' | 'greaterThan' | 'lessThan' | 'between' | 'contains';
  value?: CellValue;
  value2?: CellValue;
  formula?: string;
}

export interface CellValidation {
  type: 'list' | 'number' | 'date' | 'custom';
  criteria: ValidationCriteria;
  errorMessage?: string;
  showDropdown?: boolean;
}

export interface ValidationCriteria {
  operator?: 'between' | 'notBetween' | 'equal' | 'notEqual' | 'greaterThan' | 'lessThan';
  value?: CellValue;
  value2?: CellValue;
  list?: CellValue[];
  formula?: string;
}

export interface Chart {
  id: string;
  sheetId: string;
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'area' | 'column';
  title: string;
  dataRange: CellRange;
  position: { x: number; y: number };
  size: { width: number; height: number };
  options: ChartOptions;
}

export interface ChartOptions {
  showLegend?: boolean;
  showGridLines?: boolean;
  showDataLabels?: boolean;
  xAxisTitle?: string;
  yAxisTitle?: string;
  colors?: string[];
  stacked?: boolean;
  smooth?: boolean;
}

export interface CellRange {
  start: string;
  end: string;
}

export interface PivotTable {
  id: string;
  sheetId: string;
  sourceRange: CellRange;
  rowFields: string[];
  columnFields: string[];
  valueFields: PivotValueField[];
  filterFields?: PivotFilter[];
  position: { x: number; y: number };
}

export interface PivotValueField {
  field: string;
  aggregation: 'sum' | 'average' | 'count' | 'min' | 'max' | 'countNumbers' | 'stdDev';
  name?: string;
}

export interface PivotFilter {
  field: string;
  values: CellValue[];
}

export interface FormulaToken {
  type: 'function' | 'operator' | 'reference' | 'constant' | 'paren';
  value: string;
  position: number;
}

export interface DependencyNode {
  address: string;
  formula: string;
  dependencies: Set<string>;
  dependents: Set<string>;
}

export interface CalculationResult {
  value: CellValue;
  error?: string;
}

export interface IAPProduct {
  id: string;
  type: 'consumable' | 'non-consumable' | 'subscription';
  title: string;
  description: string;
  price: string;
  features: string[];
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  dynamicTypeSize: 'extraSmall' | 'small' | 'medium' | 'large' | 'extraLarge';
  showFormulaBar: boolean;
  showGridLines: boolean;
  showRowColumnHeaders: boolean;
  autoSave: boolean;
  calculationMode: 'automatic' | 'manual';
  decimalSeparator: '.' | ',';
  thousandsSeparator: ',' | '.' | ' ';
  dateFormat: string;
  timeFormat: string;
}

export interface GestureState {
  translationX: number;
  translationY: number;
  velocityX: number;
  velocityY: number;
  scale?: number;
  rotation?: number;
}

export interface AnimationConfig {
  duration?: number;
  stiffness?: number;
  damping?: number;
  mass?: number;
  overshootClamping?: boolean;
}
