/**
 * Google Sheets Data Service
 * Fetches and parses data from a public Google Sheet CSV export
 */

export interface CryptoData {
  [key: string]: string | number;
}

/**
 * Convert Google Sheet URL to CSV export URL
 * Example: https://docs.google.com/spreadsheets/d/SHEET_ID/edit#gid=SHEET_GID
 * Returns: https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=SHEET_GID
 */
export const convertToCSVUrl = (
  sheetUrl: string,
  sheetGid: string = "0"
): string => {
  const sheetIdMatch = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (!sheetIdMatch) {
    throw new Error("Invalid Google Sheet URL");
  }
  const sheetId = sheetIdMatch[1];
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${sheetGid}`;
};

/**
 * Parse CSV data string into rows and convert to objects
 */
export const parseCSV = (csv: string): CryptoData[] => {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) {
    return [];
  }

  // Parse headers (first line)
  const headers = parseCSVLine(lines[0]);

  // Parse data rows
  const data: CryptoData[] = lines.slice(1).map((line: string) => {
    const values = parseCSVLine(line);
    const row: CryptoData = {};

    headers.forEach((header: string, index: number) => {
      const value = values[index]?.trim() || "";

      // Try to parse as number if it's strictly a number representation
      // Using Number() instead of parseFloat() so we don't truncate dates like "2026-04-06" to 2026.
      const numValue = value === "" ? NaN : Number(value);
      row[header.trim()] = isNaN(numValue) ? value : numValue;
    });

    return row;
  });

  return data.filter((row) => Object.values(row).some((v) => v !== ""));
};

/**
 * Parse a single CSV line, handling quoted values
 */
const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
};

/**
 * Fetch data from a public Google Sheet
 * @param csvUrl - CSV export URL of the Google Sheet
 * @returns Promise resolving to parsed crypto data
 */
export const fetchSheetData = async (csvUrl: string): Promise<CryptoData[]> => {
  try {
    const response = await fetch(csvUrl);

    if (!response.ok) {
      throw new Error(`Failed to fetch sheet: ${response.statusText}`);
    }

    const csv = await response.text();
    const data = parseCSV(csv);

    return data;
  } catch (error) {
    console.error("Error fetching Google Sheet data:", error);
    throw error;
  }
};

/**
 * Detect changes between old and new data
 */
export const detectChanges = (
  oldData: CryptoData[],
  newData: CryptoData[],
  idField: string = "id"
): {
  added: CryptoData[];
  removed: CryptoData[];
  modified: Array<{ old: CryptoData; new: CryptoData }>;
} => {
  const oldMap = new Map(oldData.map((item) => [item[idField], item]));
  const newMap = new Map(newData.map((item) => [item[idField], item]));

  const added = newData.filter((item) => !oldMap.has(item[idField]));
  const removed = oldData.filter((item) => !newMap.has(item[idField]));

  const modified: Array<{ old: CryptoData; new: CryptoData }> = [];
  oldData.forEach((oldItem) => {
    const id = oldItem[idField];
    const newItem = newMap.get(id);
    if (newItem && JSON.stringify(oldItem) !== JSON.stringify(newItem)) {
      modified.push({ old: oldItem, new: newItem });
    }
  });

  return { added, removed, modified };
};
