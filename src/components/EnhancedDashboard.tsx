/**
 * Enhanced Dashboard Component
 * Comprehensive crypto dashboard with prices, alerts, charts, and tracked coins
 */

import React, { useState, useCallback, useMemo } from "react";
import { RefreshCw, Settings, ChevronDown, ChevronUp } from "lucide-react";
import { Header } from "./Header";
import { Button } from "./Button";
import { PriceCard, type CryptoPriceData } from "./PriceCard";
import { AlertSection } from "./AlertSection";
import { ChartSection, type ChartDataPoint } from "./ChartSection";
import { TrackedCoinsList, type TrackedCoin } from "./TrackedCoinsList";
import { useSheetData } from "../hooks/useSheetData";
import { createPriceAlert } from "../services/priceAlertService";
import type { PriceAlert } from "../services/priceAlertService";
import { useToast } from "../context/ToastContext";
import styles from "./EnhancedDashboard.module.css";

interface EnhancedDashboardProps {
  sheetUrl: string;
  sheetGid?: string;
  title?: string;
  subtitle?: string;
  showCharts?: boolean;
  showTrackedCoins?: boolean;
  priceAlertThreshold?: number; // % change to trigger alert
}

export const EnhancedDashboard: React.FC<EnhancedDashboardProps> = ({
  sheetUrl,
  sheetGid = "0",
  title = "Crypto Dashboard",
  subtitle,
  showCharts = true,
  showTrackedCoins = true,
  priceAlertThreshold = 5,
}) => {
  const { addToast } = useToast();
  const [showSettings, setShowSettings] = useState(false);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    alerts: true,
    prices: true,
    charts: true,
    tracked: true,
  });
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [trackedCoins, setTrackedCoins] = useState<TrackedCoin[]>([]);
  const [priceHistory, setPriceHistory] = useState<CryptoPriceData[]>([]);

  // Convert Google Sheet URL to CSV export URL
  const csvUrl = React.useMemo(() => {
    try {
      const sheetIdMatch = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (!sheetIdMatch) {
        addToast("Invalid Google Sheet URL provided", "error", 5000);
        return "";
      }
      const sheetId = sheetIdMatch[1];
      return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${sheetGid}`;
    } catch (error) {
      addToast("Failed to parse Google Sheet URL", "error", 5000);
      return "";
    }
  }, [sheetUrl, sheetGid, addToast]);

  // Fetch sheet data
  const { data, loading, error, lastUpdated, refreshData } = useSheetData({
    csvUrl,
    pollInterval: 30000,
    idField: "id",
  });

  // Transform sheet data to crypto data format
  const cryptoData = useMemo<CryptoPriceData[]>(() => {
    if (data.length > 0) {
      console.log("Sheet data sample:", data[0]);
      console.log("Available columns:", Object.keys(data[0] || {}));
    }

    return data
      .map((row: any) => {
        const symbol =
          row.symbol || row.Symbol || row.coin || row["COIN NAME"] || "";
        const name =
          row.name || row.Name || row.coin_name || row["COIN NAME"] || "";
        const price = parseFloat(
          row.price || row.Price || row["CURRENT PRICE"] || "0"
        );

        return {
          id:
            row.id ||
            row.ID ||
            `${symbol}-${
              row["LAST UPDATED TIMESTAMP"] ||
              row["LAST UPDATED TIMESTMAP"] ||
              row["last updated timestmap"] ||
              row.timestamp ||
              Date.now()
            }`,
          symbol: symbol,
          name: name,
          logo: row.logo || row.Logo || row.image || row["COIN LOGO"] || "",
          price: price,
          change24h: parseFloat(
            row.change_24h || row.change24h || row["24-HOUR CHANGE(%)"] || "0"
          ),
          marketCap: parseFloat(
            row.market_cap ||
              row.marketCap ||
              row["MARKET CAPITALIZATION"] ||
              "0"
          ),
          volume24h: parseFloat(
            row.volume_24h ||
              row.volume24h ||
              row["24-HOUR TRADING VOLUME"] ||
              "0"
          ),
          high24h: parseFloat(
            row.high_24h || row.high24h || row.High24h || "0"
          ),
          low24h: parseFloat(row.low_24h || row.low24h || row.Low24h || "0"),
          timestamp:
            row["LAST UPDATED TIMESTAMP"] ||
            row["LAST UPDATED TIMESTMAP"] ||
            row["last updated timestmap"] ||
            row.timestamp ||
            new Date().toISOString(),
        };
      })
      .filter(
        (crypto) =>
          crypto.symbol && crypto.symbol !== "" && crypto.symbol !== "UNKNOWN"
      );
  }, [data]);

  // Detect price movements and create alerts
  React.useEffect(() => {
    if (cryptoData.length === 0) return;

    const newAlerts: PriceAlert[] = [];

    cryptoData.forEach((crypto) => {
      const previousData = priceHistory.find((h) => h.id === crypto.id);
      const alert = createPriceAlert(
        crypto.symbol,
        crypto.price,
        previousData?.price,
        crypto.change24h,
        priceAlertThreshold
      );

      if (alert) {
        newAlerts.push(alert);
      }
    });

    if (newAlerts.length > 0) {
      setPriceAlerts((prev) => [...newAlerts, ...prev].slice(0, 20));
    }

    // Update price history
    setPriceHistory(cryptoData);
  }, [cryptoData, priceAlertThreshold, priceHistory]);

  // Generate chart data
  const chartData = useMemo<ChartDataPoint[]>(() => {
    if (priceHistory.length === 0) return [];

    // If no coins are explicitly tracked, use the first 5 available coins
    let symbolsToChart: string[] = [];
    if (trackedCoins.length === 0) {
      symbolsToChart = priceHistory
        .slice(0, 5)
        .map((c) => c.symbol.toUpperCase());
    } else {
      symbolsToChart = trackedCoins.map((c) => c.symbol.toUpperCase());
    }

    if (symbolsToChart.length === 0) return [];

    return priceHistory
      .filter((item) => symbolsToChart.includes(item.symbol.toUpperCase()))
      .map((item) => ({
        timestamp: item.timestamp || new Date().toISOString(),
        symbol: item.symbol,
        price: item.price,
        [`${item.symbol}-price`]: item.price,
      }));
  }, [priceHistory, trackedCoins]);

  // Handlers
  const handleAddTrackedCoin = useCallback((crypto: CryptoPriceData) => {
    setTrackedCoins((prev) => {
      const exists = prev.some((c) => c.id === crypto.id);
      if (exists) {
        return prev.filter((c) => c.id !== crypto.id);
      }
      return [
        ...prev,
        {
          id: crypto.id,
          symbol: crypto.symbol,
          name: crypto.name,
          price: crypto.price,
          change24h: crypto.change24h,
          pinned: false,
        },
      ];
    });
  }, []);

  const handleRemoveTrackedCoin = useCallback((id: string) => {
    setTrackedCoins((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const handleTogglePinCoin = useCallback((id: string) => {
    setTrackedCoins((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  }, []);

  const handleClearAlerts = useCallback(() => {
    setPriceAlerts([]);
  }, []);

  const toggleSection = useCallback((section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const getTrackedCoinSymbols = useMemo(
    () => trackedCoins.map((c) => c.symbol),
    [trackedCoins]
  );

  return (
    <div className={styles.dashboard}>
      <Header
        title={title}
        subtitle={subtitle}
        lastUpdated={lastUpdated}
        isLoading={loading}
      />

      {/* Controls */}
      <div className={styles.controls}>
        <Button
          variant="primary"
          size="md"
          onClick={refreshData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </Button>
      </div>

      {/* Error State */}
      {error && (
        <div className={styles.error}>
          <p>❌ Error: {error.message}</p>
          <Button variant="secondary" size="sm" onClick={refreshData}>
            Retry
          </Button>
        </div>
      )}

      {/* Price Grid */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2
            onClick={() => toggleSection("prices")}
            className={styles.sectionTitle}
          >
            {expandedSections.prices ? (
              <ChevronUp size={20} />
            ) : (
              <ChevronDown size={20} />
            )}
            <span>Cryptocurrencies ({cryptoData.length})</span>
          </h2>
        </div>

        {expandedSections.prices && (
          <div className={styles.priceGrid}>
            {loading && cryptoData.length === 0 ? (
              <div className={styles.loading}>Loading crypto data...</div>
            ) : cryptoData.length === 0 ? (
              <p className={styles.empty}>No crypto data available</p>
            ) : (
              cryptoData.map((crypto) => (
                <div
                  key={crypto.id}
                  className={`${styles.priceCardWrapper} ${
                    trackedCoins.some((c) => c.id === crypto.id)
                      ? styles.tracked
                      : ""
                  }`}
                >
                  <PriceCard
                    crypto={crypto}
                    onClick={() => {
                      handleAddTrackedCoin(crypto);
                    }}
                    showDetails={true}
                  />
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Alerts Section */}
      {priceAlerts.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2
              onClick={() => toggleSection("alerts")}
              className={styles.sectionTitle}
            >
              {expandedSections.alerts ? (
                <ChevronUp size={20} />
              ) : (
                <ChevronDown size={20} />
              )}
              <span>Market Alerts ({priceAlerts.length})</span>
            </h2>
          </div>

          {expandedSections.alerts && (
            <AlertSection
              alerts={priceAlerts}
              onClear={handleClearAlerts}
              maxAlerts={10}
            />
          )}
        </section>
      )}

      {/* Automation Alerts Table */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <span>Alerts Viewer (±5% Swings)</span>
          </h2>
        </div>

        <div
          className={styles.tableContainer}
          style={{
            overflowX: "auto",
            background: "rgba(15, 23, 42, 0.4)",
            borderRadius: "16px",
            padding: "16px",
            border: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              color: "var(--text)",
            }}
          >
            <thead>
              <tr
                style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}
              >
                <th style={{ padding: "12px", fontWeight: "bold" }}>Coin</th>
                <th style={{ padding: "12px", fontWeight: "bold" }}>Price</th>
                <th style={{ padding: "12px", fontWeight: "bold" }}>
                  24h Change
                </th>
                <th style={{ padding: "12px", fontWeight: "bold" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {cryptoData.filter((c) => Math.abs(c.change24h) >= 5).length >
              0 ? (
                cryptoData
                  .filter((c) => Math.abs(c.change24h) >= 5)
                  .map((coin) => (
                    <tr
                      key={coin.id}
                      style={{
                        borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                        backgroundColor: "transparent",
                        transition: "background-color 0.2s",
                      }}
                    >
                      <td
                        style={{
                          padding: "12px",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        {coin.logo && (
                          <img
                            src={coin.logo}
                            alt={coin.name}
                            style={{
                              width: "24px",
                              height: "24px",
                              borderRadius: "50%",
                            }}
                          />
                        )}
                        <span style={{ fontWeight: "500" }}>{coin.name}</span>
                        <span
                          style={{
                            color: "var(--text-secondary)",
                            fontSize: "0.85em",
                          }}
                        >
                          {coin.symbol}
                        </span>
                      </td>
                      <td style={{ padding: "12px", fontFamily: "monospace" }}>
                        $
                        {coin.price.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 6,
                        })}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          color: coin.change24h > 0 ? "#10b981" : "#ef4444",
                          fontWeight: "bold",
                        }}
                      >
                        {coin.change24h > 0 ? "▲" : "▼"}{" "}
                        {Math.abs(coin.change24h).toFixed(2)}%
                      </td>
                      <td style={{ padding: "12px" }}>
                        <span
                          style={{
                            padding: "4px 8px",
                            borderRadius: "12px",
                            fontSize: "0.75rem",
                            fontWeight: "bold",
                            background:
                              coin.change24h > 0
                                ? "rgba(16, 185, 129, 0.2)"
                                : "rgba(239, 68, 68, 0.2)",
                            color: coin.change24h > 0 ? "#10b981" : "#ef4444",
                          }}
                        >
                          ALERT DISPATCHED
                        </span>
                      </td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      padding: "24px",
                      textAlign: "center",
                      color: "var(--text-secondary)",
                    }}
                  >
                    No coins have hit the ±5% alert threshold yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>
          Data refreshes every 30 seconds • Market data from Google Sheets (via
          Make.com)
        </p>
      </footer>
    </div>
  );
};
