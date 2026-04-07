/**
 * Price Alert Detection Service
 * Detects significant market moves and price alerts
 */

export interface PriceAlert {
    id: string;
    symbol: string;
    type: "bull" | "bear" | "volume_spike" | "custom";
    message: string;
    severity: "info" | "warning" | "danger";
    price: number;
    changePercent: number;
    timestamp: Date;
}

/**
 * Detect significant price movements
 * @param currentPrice Current price
 * @param previousPrice Previous price
 * @param thresholdPercent Alert threshold (default 5%)
 */
export const detectPriceMovement = (
    currentPrice: number,
    previousPrice: number | undefined,
    thresholdPercent = 5
): { type: "bull" | "bear" | null; changePercent: number } => {
    if (!previousPrice) return { type: null, changePercent: 0 };

    const changePercent =
        ((currentPrice - previousPrice) / previousPrice) * 100;

    if (Math.abs(changePercent) >= thresholdPercent) {
        return {
            type: changePercent > 0 ? "bull" : "bear",
            changePercent,
        };
    }

    return { type: null, changePercent };
};

/**
 * Detect volume spike
 * @param currentVolume Current volume
 * @param avgVolume Average volume
 * @param thresholdMultiplier Alert when volume is 2x average (default)
 */
export const detectVolumeSpike = (
    currentVolume: number,
    avgVolume: number | undefined,
    thresholdMultiplier = 2
): boolean => {
    if (!avgVolume) return false;
    return currentVolume >= avgVolume * thresholdMultiplier;
};

/**
 * Create price alert from data change
 */
export const createPriceAlert = (
    symbol: string,
    currentPrice: number,
    previousPrice: number | undefined,
    _changePercent: number,
    alertThreshold = 5
): PriceAlert | null => {
    const priceChange = detectPriceMovement(
        currentPrice,
        previousPrice,
        alertThreshold
    );

    if (!priceChange.type) return null;

    return {
        id: `${symbol}-${Date.now()}`,
        symbol,
        type: priceChange.type,
        message: `${symbol} ${
            priceChange.type === "bull" ? "📈 surged" : "📉 dropped"
        } ${Math.abs(priceChange.changePercent).toFixed(2)}%`,
        severity:
            Math.abs(priceChange.changePercent) > 10 ? "danger" : "warning",
        price: currentPrice,
        changePercent: priceChange.changePercent,
        timestamp: new Date(),
    };
};
