/**
 * Utility functions for cell operations
 */

/**
 * Convert column index to letter (0 -> A, 25 -> Z, 26 -> AA)
 */
export function columnIndexToLetter(index: number): string {
  let column = '';
  let temp = index + 1;

  while (temp > 0) {
    const remainder = (temp - 1) % 26;
    column = String.fromCharCode(65 + remainder) + column;
    temp = Math.floor((temp - 1) / 26);
  }

  return column;
}

/**
 * Convert column letter to index (A -> 0, Z -> 25, AA -> 26)
 */
export function columnLetterToIndex(letter: string): number {
  let index = 0;

  for (let i = 0; i < letter.length; i++) {
    index = index * 26 + (letter.charCodeAt(i) - 64);
  }

  return index - 1;
}

/**
 * Convert row and column indices to cell address (0, 0 -> A1)
 */
export function toCellAddress(row: number, col: number): string {
  return `${columnIndexToLetter(col)}${row + 1}`;
}

/**
 * Parse cell address to row and column indices (A1 -> [0, 0])
 */
export function parseCellAddress(address: string): { row: number; col: number } | null {
  const match = address.match(/^([A-Z]+)(\d+)$/);
  if (!match) return null;

  const col = columnLetterToIndex(match[1]);
  const row = parseInt(match[2], 10) - 1;

  return { row, col };
}

/**
 * Format cell value based on format string
 */
export function formatCellValue(value: any, format?: string): string {
  if (value === null || value === undefined) return '';

  if (!format) return String(value);

  // Handle number formats
  if (typeof value === 'number') {
    if (format.includes('%')) {
      return `${(value * 100).toFixed(2)}%`;
    }
    if (format.includes('$')) {
      return `$${value.toFixed(2)}`;
    }
    if (format.includes(',')) {
      return value.toLocaleString();
    }
    const decimals = (format.match(/\./g) || []).length;
    if (decimals > 0) {
      return value.toFixed(decimals);
    }
  }

  // Handle date formats
  if (value instanceof Date) {
    return value.toLocaleDateString();
  }

  return String(value);
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if address is within range
 */
export function isInRange(
  address: string,
  start: string,
  end: string
): boolean {
  const addr = parseCellAddress(address);
  const startAddr = parseCellAddress(start);
  const endAddr = parseCellAddress(end);

  if (!addr || !startAddr || !endAddr) return false;

  return (
    addr.row >= startAddr.row &&
    addr.row <= endAddr.row &&
    addr.col >= startAddr.col &&
    addr.col <= endAddr.col
  );
}

/**
 * Get all addresses in a range
 */
export function getAddressesInRange(start: string, end: string): string[] {
  const startAddr = parseCellAddress(start);
  const endAddr = parseCellAddress(end);

  if (!startAddr || !endAddr) return [];

  const addresses: string[] = [];

  for (let row = startAddr.row; row <= endAddr.row; row++) {
    for (let col = startAddr.col; col <= endAddr.col; col++) {
      addresses.push(toCellAddress(row, col));
    }
  }

  return addresses;
}
