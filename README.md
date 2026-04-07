# 🚀 Crypto Dashboard

A modern, highly responsive crypto dashboard built with React, TypeScript, Tailwind CSS, and custom CSS variables. Fetches real-time data from a public Google Sheet and displays it with automatic 30-second polling, light/dark theme support, and toast notifications.

## ✨ Features

### 📊 Data Management

-   **Google Sheets Integration**: Fetch data directly from a public Google Sheet
-   **Auto-Polling**: Automatically refreshes data every 30 seconds
-   **Change Detection**: Detects and alerts on new, modified, or removed items
-   **CSV Export Support**: Converts Google Sheet URL to CSV export automatically

### 🎨 UI/UX

-   **Light & Dark Theme**: Automatic theme detection with manual toggle, persisted in localStorage
-   **Fully Responsive**: Mobile-first design with `clamp()` for fluid scaling
-   **Component Library**: Reusable, accessible UI components (Card, Button, DataTable, Header, etc.)
-   **Toast Notifications**: Real-time alerts for data changes with auto-dismiss

### 🔧 Developer Experience

-   **TypeScript**: Full type safety with strict mode enabled
-   **CSS Variables**: All colors and sizes defined as CSS variables for easy theme customization
-   **Responsive Typography**: Font sizes scale from mobile to desktop using `clamp()`
-   **Performance**: Optimized with React hooks, memoization, and code splitting

### ♿ Accessibility

-   Semantic HTML for all components
-   ARIA labels for interactive elements
-   Focus-visible outlines for keyboard navigation
-   Color contrast compliance

## 📋 Getting Started

### Prerequisites

-   Node.js 18+
-   npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd Crypto-Dashboard

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Configuration

1. **Set Your Google Sheet URL**

    Open [src/App.tsx](src/App.tsx) and update the `sheetUrl` prop:

    ```tsx
    <Dashboard
        sheetUrl="https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit"
        sheetGid="0"
        title="Crypto Dashboard"
        subtitle="Real-time cryptocurrency data from Google Sheets"
    />
    ```

2. **Make Your Google Sheet Public**

    - Open your Google Sheet
    - Click **Share** → **Change to "Anyone with the link"** → **Link**
    - Copy the shareable link URL

3. **Format Your Data**

    Create a Google Sheet with at least one header row. Example:

    | id  | symbol | price    | change_24h | market_cap   |
    | --- | ------ | -------- | ---------- | ------------ |
    | 1   | BTC    | 45230.50 | 2.5        | 890000000000 |
    | 2   | ETH    | 2350.75  | -1.2       | 280000000000 |

    The dashboard will automatically:

    - Create columns for each header
    - Format numbers with 2 decimal places
    - Make columns sortable
    - Enable/disable row clicks

## 🎯 Architecture

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.tsx       # Button component with variants
│   ├── Card.tsx         # Card container component
│   ├── Dashboard.tsx    # Main dashboard layout
│   ├── DataTable.tsx    # Dynamic data table with sorting
│   ├── Header.tsx       # Header with theme toggle
│   ├── Toast.tsx        # Toast notification display
│   └── *.module.css     # Component-specific styles
├── context/             # React Context providers
│   └── ToastContext.tsx # Global toast notifications
├── hooks/               # Custom React hooks
│   └── useSheetData.ts  # Google Sheets data polling hook
├── services/            # Business logic & utilities
│   ├── googleSheets.ts  # Google Sheets fetching & parsing
│   └── alertService.ts  # Alert message templates
├── index.css            # Global styles with CSS variables
└── App.tsx              # App root component
```

### Key Components

#### `useSheetData` Hook

Handles all data fetching and polling logic:

```tsx
const { data, loading, error, lastUpdated, refreshData } = useSheetData({
    csvUrl: "https://docs.google.com/spreadsheets/d/.../export?format=csv",
    pollInterval: 30000, // 30 seconds
    idField: "id", // Field to identify unique records
});
```

#### `Dashboard` Component

Main dashboard layout with controls and data display:

```tsx
<Dashboard
    sheetUrl="https://docs.google.com/spreadsheets/d/..."
    sheetGid="0"
    title="Crypto Dashboard"
    subtitle="Real-time data"
/>
```

#### `DataTable` Component

Displays data with sorting and formatting:

```tsx
<DataTable
    columns={columns} // Column definitions
    data={cryptoData} // Table data
    loading={isLoading} // Loading state
    onRowClick={handler} // Optional row click handler
    maxHeight={true} // Scrollable with max height
/>
```

## 🎨 Theming

### CSS Variables

All colors and sizes use CSS variables defined in [src/index.css](src/index.css):

**Primary Colors:**

-   `--primary`: Main brand color
-   `--secondary`: Secondary accent
-   `--success`: Green for gains
-   `--danger`: Red for losses
-   `--warning`: Orange for warnings
-   `--info`: Blue for information

**Responsive Sizing (using `clamp()`):**

-   Font sizes: `--font-xs` to `--font-4xl`
-   Spacing: `--space-xs` to `--space-2xl`
-   Border radius: `--radius-sm` to `--radius-xl`

**Example:**

```css
/* Font scales between 0.75rem and 1.25rem based on viewport */
--font-lg: clamp(1rem, 2.5vw, 1.25rem);

/* Padding scales between 1rem and 2rem based on viewport */
--space-md: clamp(1rem, 2vw, 1.5rem);
```

### Dark/Light Mode

Theme automatically switches based on OS preference. Users can manually toggle via the theme button in the header.

Persisted in localStorage as `theme: 'dark' | 'light'`

## 📱 Responsive Design

The dashboard uses `clamp()` for true fluid scaling:

```css
/* Instead of media queries for every breakpoint */
padding: clamp(1rem, 3vw, 2rem);

/* Scales smoothly from 300px to 1400px container width */
max-width: clamp(280px, 90vw, 1400px);
```

**Breakpoints (reference):**

-   Mobile: < 640px
-   Tablet: 640px - 1024px
-   Desktop: > 1024px

## 🔄 Data Flow

1. **Initial Load**: Dashboard mounts → `useSheetData` fetches data immediately
2. **Polling**: Every 30 seconds, new data is fetched from Google Sheet
3. **Change Detection**: Old vs new data compared, changes detected
4. **Alerts**: Toast notifications shown for adds, updates, deletes
5. **UI Update**: Data state updates, table re-renders with new data

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

Outputs optimized files to `dist/` directory.

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

Connect your Git repository to Netlify → Auto-deploys on push

### Important: Google Sheets CORS

Make sure your Google Sheet is **publicly shared** (anyone with link). Fetch requests to Google Sheets CSV export work due to CORS headers on Google's infrastructure.

## 🛠 Customization

### Add Custom Columns

Modify the column formatting in [src/components/Dashboard.tsx](src/components/Dashboard.tsx):

```tsx
const columns: Column[] = React.useMemo(() => {
    return Object.keys(firstRow).map((key) => ({
        key,
        label: key.toUpperCase(),
        sortable: true,
        format: (value) => {
            // Custom formatting for this column
            if (key === "price") {
                return `$${parseFloat(value).toFixed(2)}`;
            }
            return value;
        },
        align: "right", // 'left' | 'center' | 'right'
    }));
}, [data]);
```

### Change Poll Interval

In [src/App.tsx](src/App.tsx), pass `pollInterval` to `useSheetData`:

```tsx
const { data } = useSheetData({
    csvUrl,
    pollInterval: 10000, // 10 seconds instead of 30
});
```

### Customize Colors

Edit CSS variables in [src/index.css](src/index.css):

```css
:root {
    --primary: #your-color;
    --success: #your-green;
    --danger: #your-red;
    /* ... etc */
}
```

## 🐛 Troubleshooting

### "Failed to fetch sheet" Error

**Solution**: Verify your Google Sheets:

-   Sheet is publicly shared (anyone with link)
-   URL contains `/d/` followed by sheet ID
-   Sheet contains data with headers in first row

### Dark theme not persisting

**Solution**: Check localStorage in browser DevTools → Make sure cookies allow localStorage

### Data not updating

**Solution**:

-   Check network tab for failed CSV export requests
-   Wait 30+ seconds for automatic refresh
-   Click "Refresh Now" button
-   Check Google Sheet actually has new data

### Responsive design not working

**Solution**: Clear browser cache and rebuild with `npm run build`

## 📚 Resources

-   [React Documentation](https://react.dev)
-   [TypeScript Handbook](https://www.typescriptlang.org/docs/)
-   [CSS Clamp Guide](https://web.dev/articles/min-max-clamp)
-   [Google Sheets API](https://developers.google.com/sheets/api)
-   [Tailwind CSS](https://tailwindcss.com)

## 📄 License

This project is open source. Feel free to fork and modify!

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

**Built with ❤️ for real-time crypto tracking**
{
files: ['**/*.{ts,tsx}'],
extends: [
// Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },

},
])

````

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
````
