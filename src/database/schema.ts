/**
 * Database schema for SheetSmith
 * Using Drizzle ORM with SQLite
 */

import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const workbooks = sqliteTable('workbooks', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const sheets = sqliteTable('sheets', {
  id: text('id').primaryKey(),
  workbookId: text('workbook_id')
    .notNull()
    .references(() => workbooks.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  index: integer('index').notNull(),
  rowCount: integer('row_count').notNull().default(1000),
  columnCount: integer('column_count').notNull().default(26),
  frozenRows: integer('frozen_rows'),
  frozenColumns: integer('frozen_columns'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const cells = sqliteTable('cells', {
  id: text('id').primaryKey(),
  sheetId: text('sheet_id')
    .notNull()
    .references(() => sheets.id, { onDelete: 'cascade' }),
  address: text('address').notNull(),
  value: text('value'),
  formula: text('formula'),
  dataType: text('data_type').notNull().default('string'), // string, number, boolean, date
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const cellFormats = sqliteTable('cell_formats', {
  id: text('id').primaryKey(),
  cellId: text('cell_id')
    .notNull()
    .references(() => cells.id, { onDelete: 'cascade' }),
  bold: integer('bold', { mode: 'boolean' }),
  italic: integer('italic', { mode: 'boolean' }),
  underline: integer('underline', { mode: 'boolean' }),
  strikethrough: integer('strikethrough', { mode: 'boolean' }),
  fontFamily: text('font_family'),
  fontSize: integer('font_size'),
  fontColor: text('font_color'),
  backgroundColor: text('background_color'),
  horizontalAlign: text('horizontal_align'),
  verticalAlign: text('vertical_align'),
  numberFormat: text('number_format'),
  borderTop: text('border_top'), // JSON string
  borderRight: text('border_right'), // JSON string
  borderBottom: text('border_bottom'), // JSON string
  borderLeft: text('border_left'), // JSON string
});

export const conditionalFormats = sqliteTable('conditional_formats', {
  id: text('id').primaryKey(),
  sheetId: text('sheet_id')
    .notNull()
    .references(() => sheets.id, { onDelete: 'cascade' }),
  range: text('range').notNull(), // JSON string of CellRange
  type: text('type').notNull(),
  rule: text('rule').notNull(), // JSON string
  format: text('format').notNull(), // JSON string
  priority: integer('priority').notNull().default(0),
});

export const charts = sqliteTable('charts', {
  id: text('id').primaryKey(),
  sheetId: text('sheet_id')
    .notNull()
    .references(() => sheets.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  title: text('title').notNull(),
  dataRange: text('data_range').notNull(), // JSON string
  positionX: real('position_x').notNull(),
  positionY: real('position_y').notNull(),
  width: real('width').notNull(),
  height: real('height').notNull(),
  options: text('options').notNull(), // JSON string
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const pivotTables = sqliteTable('pivot_tables', {
  id: text('id').primaryKey(),
  sheetId: text('sheet_id')
    .notNull()
    .references(() => sheets.id, { onDelete: 'cascade' }),
  sourceRange: text('source_range').notNull(), // JSON string
  rowFields: text('row_fields').notNull(), // JSON array
  columnFields: text('column_fields').notNull(), // JSON array
  valueFields: text('value_fields').notNull(), // JSON array
  filterFields: text('filter_fields'), // JSON array
  positionX: real('position_x').notNull(),
  positionY: real('position_y').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const appSettings = sqliteTable('app_settings', {
  id: text('id').primaryKey(),
  theme: text('theme').notNull().default('auto'),
  dynamicTypeSize: text('dynamic_type_size').notNull().default('medium'),
  showFormulaBar: integer('show_formula_bar', { mode: 'boolean' }).notNull().default(true),
  showGridLines: integer('show_grid_lines', { mode: 'boolean' }).notNull().default(true),
  showRowColumnHeaders: integer('show_row_column_headers', { mode: 'boolean' }).notNull().default(true),
  autoSave: integer('auto_save', { mode: 'boolean' }).notNull().default(true),
  calculationMode: text('calculation_mode').notNull().default('automatic'),
  decimalSeparator: text('decimal_separator').notNull().default('.'),
  thousandsSeparator: text('thousands_separator').notNull().default(','),
  dateFormat: text('date_format').notNull().default('MM/DD/YYYY'),
  timeFormat: text('time_format').notNull().default('HH:mm:ss'),
  updatedAt: text('updated_at').notNull(),
});

export type Workbook = typeof workbooks.$inferSelect;
export type InsertWorkbook = typeof workbooks.$inferInsert;
export type Sheet = typeof sheets.$inferSelect;
export type InsertSheet = typeof sheets.$inferInsert;
export type Cell = typeof cells.$inferSelect;
export type InsertCell = typeof cells.$inferInsert;
