/**
 * Database client for SheetSmith
 * Uses react-native-quick-sqlite with Drizzle ORM
 */

import { drizzle } from 'drizzle-orm/quick-sqlite';
import { open } from 'react-native-quick-sqlite';
import * as schema from './schema';

const sqliteDB = open({ name: 'sheetsmith.db' });

export const db = drizzle(sqliteDB, { schema });

// Migration function
export async function runMigrations() {
  try {
    // Create tables if they don't exist
    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS workbooks (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS sheets (
        id TEXT PRIMARY KEY,
        workbook_id TEXT NOT NULL,
        name TEXT NOT NULL,
        index INTEGER NOT NULL,
        row_count INTEGER NOT NULL DEFAULT 1000,
        column_count INTEGER NOT NULL DEFAULT 26,
        frozen_rows INTEGER,
        frozen_columns INTEGER,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (workbook_id) REFERENCES workbooks(id) ON DELETE CASCADE
      );
    `);

    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS cells (
        id TEXT PRIMARY KEY,
        sheet_id TEXT NOT NULL,
        address TEXT NOT NULL,
        value TEXT,
        formula TEXT,
        data_type TEXT NOT NULL DEFAULT 'string',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (sheet_id) REFERENCES sheets(id) ON DELETE CASCADE
      );
    `);

    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS cell_formats (
        id TEXT PRIMARY KEY,
        cell_id TEXT NOT NULL,
        bold INTEGER,
        italic INTEGER,
        underline INTEGER,
        strikethrough INTEGER,
        font_family TEXT,
        font_size INTEGER,
        font_color TEXT,
        background_color TEXT,
        horizontal_align TEXT,
        vertical_align TEXT,
        number_format TEXT,
        border_top TEXT,
        border_right TEXT,
        border_bottom TEXT,
        border_left TEXT,
        FOREIGN KEY (cell_id) REFERENCES cells(id) ON DELETE CASCADE
      );
    `);

    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS conditional_formats (
        id TEXT PRIMARY KEY,
        sheet_id TEXT NOT NULL,
        range TEXT NOT NULL,
        type TEXT NOT NULL,
        rule TEXT NOT NULL,
        format TEXT NOT NULL,
        priority INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (sheet_id) REFERENCES sheets(id) ON DELETE CASCADE
      );
    `);

    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS charts (
        id TEXT PRIMARY KEY,
        sheet_id TEXT NOT NULL,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        data_range TEXT NOT NULL,
        position_x REAL NOT NULL,
        position_y REAL NOT NULL,
        width REAL NOT NULL,
        height REAL NOT NULL,
        options TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (sheet_id) REFERENCES sheets(id) ON DELETE CASCADE
      );
    `);

    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS pivot_tables (
        id TEXT PRIMARY KEY,
        sheet_id TEXT NOT NULL,
        source_range TEXT NOT NULL,
        row_fields TEXT NOT NULL,
        column_fields TEXT NOT NULL,
        value_fields TEXT NOT NULL,
        filter_fields TEXT,
        position_x REAL NOT NULL,
        position_y REAL NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (sheet_id) REFERENCES sheets(id) ON DELETE CASCADE
      );
    `);

    sqliteDB.execute(`
      CREATE TABLE IF NOT EXISTS app_settings (
        id TEXT PRIMARY KEY,
        theme TEXT NOT NULL DEFAULT 'auto',
        dynamic_type_size TEXT NOT NULL DEFAULT 'medium',
        show_formula_bar INTEGER NOT NULL DEFAULT 1,
        show_grid_lines INTEGER NOT NULL DEFAULT 1,
        show_row_column_headers INTEGER NOT NULL DEFAULT 1,
        auto_save INTEGER NOT NULL DEFAULT 1,
        calculation_mode TEXT NOT NULL DEFAULT 'automatic',
        decimal_separator TEXT NOT NULL DEFAULT '.',
        thousands_separator TEXT NOT NULL DEFAULT ',',
        date_format TEXT NOT NULL DEFAULT 'MM/DD/YYYY',
        time_format TEXT NOT NULL DEFAULT 'HH:mm:ss',
        updated_at TEXT NOT NULL
      );
    `);

    // Create indexes for performance
    sqliteDB.execute('CREATE INDEX IF NOT EXISTS idx_sheets_workbook_id ON sheets(workbook_id);');
    sqliteDB.execute('CREATE INDEX IF NOT EXISTS idx_cells_sheet_id ON cells(sheet_id);');
    sqliteDB.execute('CREATE INDEX IF NOT EXISTS idx_cells_address ON cells(address);');
    sqliteDB.execute('CREATE INDEX IF NOT EXISTS idx_charts_sheet_id ON charts(sheet_id);');
    sqliteDB.execute('CREATE INDEX IF NOT EXISTS idx_pivot_tables_sheet_id ON pivot_tables(sheet_id);');

    // Initialize default settings if not exists
    const settingsCheck = sqliteDB.execute('SELECT COUNT(*) as count FROM app_settings;');
    if (settingsCheck.rows?._array[0]?.count === 0) {
      sqliteDB.execute(`
        INSERT INTO app_settings (id, updated_at)
        VALUES ('default', datetime('now'));
      `);
    }

    console.log('Database migrations completed successfully');
  } catch (error) {
    console.error('Migration error:', error);
    throw error;
  }
}

export { schema };
