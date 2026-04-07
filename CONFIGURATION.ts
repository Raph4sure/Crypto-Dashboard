/**
 * Configuration Guide for Crypto Dashboard
 *
 * Follow these steps to set up your crypto dashboard with a Google Sheet
 */

/**
 * STEP 1: Create Your Google Sheet
 *
 * 1. Go to Google Sheets: https://sheets.google.com
 * 2. Click "New" → "Spreadsheet"
 * 3. Name it "Crypto Dashboard Data" (or your preferred name)
 * 4. Rename the sheet tab from "Sheet1" to "data" (optional, the GID will be 0 for first sheet)
 *
 * STEP 2: Add Your Data
 *
 * Create headers in the first row:
 * - id (unique identifier, required for change detection)
 * - Any columns you want to display
 *
 * Example data structure:
 *
 * | id | symbol | name          | price    | change_24h | market_cap | volume_24h |
 * |----|--------|---------------|----------|-----------|-----------|-----------|
 * | 1  | BTC    | Bitcoin       | 45230.50 | 2.5       | 890000000000 | 35000000000 |
 * | 2  | ETH    | Ethereum      | 2350.75  | -1.2      | 280000000000 | 15000000000 |
 * | 3  | XRP    | Ripple        | 0.524    | 0.8       | 28000000000  | 2000000000 |
 * | 4  | ADA    | Cardano       | 0.98     | 1.1       | 36000000000  | 800000000 |
 * | 5  | SOL    | Solana        | 142.50   | 3.2       | 62000000000  | 3500000000 |
 *
 * Data Tips:
 * - Numbers will be right-aligned in the table
 * - Text will be left-aligned
 * - Empty cells display as "-"
 * - Any column type is supported
 *
 * STEP 3: Share Your Sheet
 *
 * 1. Click the "Share" button (top right)
 * 2. Configure sharing: "Anyone with the link"
 * 3. Copy the sharing link
 *
 * It will look like: https://docs.google.com/spreadsheets/d/1ABC_xyz.../edit#gid=0
 *
 * STEP 4: Get Your Sheet ID and GID
 *
 * From your sharing link: https://docs.google.com/spreadsheets/d/SHEET_ID/edit#gid=GID
 *
 * - SHEET_ID: The long string between /d/ and /edit
 * - GID: The number after gid= (usually 0 for the first sheet)
 *
 * Example:
 * URL: https://docs.google.com/spreadsheets/d/1pZTy8j_X9KpQ-5L2mZ/edit#gid=0
 * SHEET_ID: 1pZTy8j_X9KpQ-5L2mZ
 * GID: 0
 *
 * STEP 5: Configure Dashboard
 *
 * Open src/App.tsx and update:
 *
 * ```tsx
 * <Dashboard
 *   sheetUrl="https://docs.google.com/spreadsheets/d/SHEET_ID/edit"
 *   sheetGid="GID"
 *   title="My Crypto Dashboard"
 *   subtitle="Real-time cryptocurrency data"
 * />
 * ```
 *
 * Replace:
 * - SHEET_ID: With your actual sheet ID
 * - GID: With your sheet's GID (0 for first sheet, 123456 for other sheets)
 *
 * STEP 6: Test It
 *
 * Open terminal:
 * ```bash
 * npm run dev
 * ```
 *
 * App will open at http://localhost:5173
 *
 * You should see:
 * - Header with title and theme toggle
 * - Data table with your Google Sheet data
 * - "Loaded 5 items" toast notification
 * - Refresh button in controls
 * - Status showing "Updated just now"
 *
 * STEP 7: Test Real-time Updates
 *
 * 1. Keep the dashboard open
 * 2. Open your Google Sheet in another tab
 * 3. Add a new row or change a value
 * 4. Wait 30 seconds (or click "Refresh Now")
 * 5. You should see a toast notification about the change
 * 6. The table updates automatically
 *
 * STEP 8: Deploy
 *
 * Build for production:
 * ```bash
 * npm run build
 * ```
 *
 * Deploy dist/ folder to Vercel, Netlify, or your preferred host
 *
 *
 * TROUBLESHOOTING
 *
 * Q: "Failed to fetch sheet" error
 * A: Make sure:
 *    - Sheet is public (Share → "Anyone with the link")
 *    - Sheet ID is correct
 *    - URL format is correct: https://docs.google.com/spreadsheets/d/SHEET_ID/edit
 *
 * Q: Data doesn't update automatically
 * A:
 *    - Check browser console for errors (F12 → Console tab)
 *    - Network tab shows CSV export request failing? Verify sheet is public
 *    - Wait 30 seconds, app polls every 30 seconds
 *    - Or click "Refresh Now" button
 *
 * Q: Numbers formatted strangely
 * A: Edit column in Dashboard.tsx to add custom formatting:
 *
 *    ```tsx
 *    format: (value) => {
 *      if (column === 'price') return '$' + value.toFixed(2);
 *      if (column === 'market_cap') return '$' + (value/1e9).toFixed(2) + 'B';
 *      return value;
 *    }
 *    ```
 *
 * Q: Dark mode not working
 * A:
 *    - Check localStorage in DevTools (F12 → Application → Local Storage)
 *    - Check prefers-color-scheme in system settings
 *    - Try clicking theme toggle button in header
 *
 * Q: Table doesn't look good on mobile
 * A: It should scale automatically with clamp(). If not:
 *    - Clear browser cache: Ctrl+Shift+Delete (Chrome) or Cmd+Shift+R (Mac)
 *    - Rebuild: npm run build
 *    - Check viewport meta tag in index.html
 *
 *
 * CUSTOMIZATION EXAMPLES
 *
 * 1. Change refresh interval from 30s to 10s
 *
 *    In src/App.tsx, modify the useSheetData call in Dashboard:
 *    const { data } = useSheetData({
 *      csvUrl: url,
 *      pollInterval: 10000,  // 10 seconds
 *    });
 *
 * 2. Add custom formatting to price column
 *
 *    In src/components/Dashboard.tsx, modify the columns array:
 *    columns.map(col => ({
 *      ...col,
 *      format: col.key === 'price'
 *        ? (v) => `$${Number(v).toFixed(2)}`
 *        : col.format
 *    }))
 *
 * 3. Change theme colors
 *
 *    Edit src/index.css and update CSS variables:
 *    :root {
 *      --primary: #your-color;
 *      --success: #your-green;
 *      etc.
 *    }
 *
 * 4. Adjust responsive sizing
 *
 *    In src/index.css, modify clamp() values:
 *    --font-lg: clamp(1rem, 2.5vw, 1.25rem);
 *    --space-md: clamp(1rem, 2vw, 1.5rem);
 *
 * 5. Change container max-width
 *
 *    In src/index.css:
 *    --container-width: clamp(280px, 90vw, 1400px);
 *
 *
 * ADVANCED: Multiple Sheets
 *
 * If you have multiple sheets in one workbook:
 *
 * Sheet 1 (default): name "data", GID = 0
 * Sheet 2: name "alerts", GID = 123456  (shown in edit URL: #gid=123456)
 *
 * To use Sheet 2:
 * <Dashboard sheetUrl="..." sheetGid="123456" />
 *
 *
 * PERFORMANCE NOTES
 *
 * - Polling every 30 seconds is reasonable for most use cases
 * - Reduce to 10s only if you need very frequent updates
 * - Dashboard includes change detection to avoid unnecessary re-renders
 * - Data is memoized and only re-fetches on URL/GID changes
 *
 *
 * SECURITY
 *
 * - Only share your Sheet with "Anyone with the link"
 * - Don't include sensitive data in the public sheet
 * - The read-only CSV export is used, not the full Sheets API
 * - No authentication required for public sheets
 *
 *
 * For more help, check the README.md file!
 */

export const CONFIG = {
    // Dashboard settings
    POLL_INTERVAL: 30000, // 30 seconds
    DEFAULT_ID_FIELD: "id",
    DEFAULT_DECIMAL_PLACES: 2,

    // Toast settings
    TOAST_DURATION: 4000, // 4 seconds auto-dismiss
    TOAST_ERROR_DURATION: 5000,

    // Table settings
    MAX_TABLE_HEIGHT: "600px",
    ITEMS_PER_PAGE: 100,
};
