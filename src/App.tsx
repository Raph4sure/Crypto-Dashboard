/**
 * Main App Component
 * Crypto Dashboard with Real-time Data from Google Sheets
 */

import { ToastProvider, useToast } from "./context/ToastContext";
import { EnhancedDashboard } from "./components/EnhancedDashboard";
import { ToastContainer } from "./components/Toast";
import "./App.css";

/**
 * Inner App Component - uses Toast provider
 */
function AppContent() {
    const { toasts, removeToast } = useToast();

    return (
        <div className="app-container">
            <EnhancedDashboard
                // Replace with your public Google Sheet URL
                sheetUrl="https://docs.google.com/spreadsheets/d/1LqCqcGAhxjzTGClDAUgQGfobweKa5jvDTMb-ELhSb1s/edit?usp=sharing"
                sheetGid="0"
                title="Crypto Dashboard"
                subtitle="Real-time cryptocurrency data with price alerts and charts"
                showCharts={true}
                showTrackedCoins={true}
                priceAlertThreshold={5}
            />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}

/**
 * Main App with providers
 */
function App() {
    return (
        <ToastProvider>
            <AppContent />
        </ToastProvider>
    );
}

export default App;
