/**
 * Alert/Toast Notification Service
 */

export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
    timestamp: number;
}

let toastId = 0;
const getNextId = (): string => `toast-${++toastId}`;

/**
 * Create a new toast notification
 */
export const createToast = (
    message: string,
    type: ToastType = "info",
    duration = 4000
): Toast => {
    return {
        id: getNextId(),
        message,
        type,
        duration,
        timestamp: Date.now(),
    };
};

/**
 * Alert messages for crypto data changes
 */
export const alertMessages = {
    priceChange: (symbol: string, oldPrice: number, newPrice: number) => {
        const change = newPrice - oldPrice;
        const direction = change > 0 ? "📈" : "📉";
        const percent = ((change / oldPrice) * 100).toFixed(2);
        return `${direction} ${symbol}: $${newPrice.toFixed(2)} (${percent}%)`;
    },
    newCrypto: (symbol: string) => `✨ New cryptocurrency added: ${symbol}`,
    priceDrop: (symbol: string, threshold: string) =>
        `⚠️ ${symbol} dropped below ${threshold}`,
    priceRise: (symbol: string, threshold: string) =>
        `🚀 ${symbol} rose above ${threshold}`,
    dataError: (error: string) => `❌ Error loading data: ${error}`,
    dataLoaded: (count: number) => `✅ Loaded ${count} cryptocurrencies`,
    syncStatus: (status: "synced" | "syncing" | "failed") => {
        switch (status) {
            case "synced":
                return "✅ Data synced successfully";
            case "syncing":
                return "🔄 Syncing data...";
            case "failed":
                return "❌ Failed to sync data";
            default:
                return "Data sync";
        }
    },
};
