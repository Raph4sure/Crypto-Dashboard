import { useEffect, useState, useCallback, useRef } from "react";
import type { Toast } from "../services/alertService";
import { createToast } from "../services/alertService";

export interface UseCryptoDataOptions {
  pollInterval?: number;
}

export interface UseCryptoDataResult {
  data: any[];
  loading: boolean;
  error: Error | null;
  lastUpdated: Date | null;
  isPolling: boolean;
  refreshData: () => Promise<void>;
  stopPolling: () => void;
  startPolling: () => void;
  toasts: Toast[];
}

export const useCryptoData = ({
  pollInterval = 60000,
}: UseCryptoDataOptions = {}): UseCryptoDataResult => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );

  const addToast = useCallback((toast: Toast) => {
    setToasts((prev) => [...prev, toast]);
    if (toast.duration) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, toast.duration);
    }
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false"
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please wait a minute.");
        }
        throw new Error("Failed to fetch crypto data");
      }

      const result = await response.json();

      const transformed = result.map((coin: any) => ({
        id: coin.id,
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        logo: coin.image,
        price: coin.current_price,
        change_24h: coin.price_change_percentage_24h,
        market_cap: coin.market_cap,
        volume_24h: coin.total_volume,
        high_24h: coin.high_24h,
        low_24h: coin.low_24h,
        timestamp: coin.last_updated,
      }));

      setData(transformed);
      setLastUpdated(new Date());
      setLoading(false);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Unknown error");
      setError(error);
      addToast(createToast(`❌ Error: ${error.message}`, "error", 5000));
      setLoading(false);
    }
  }, [addToast]);

  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) return;
    setIsPolling(true);
    fetchData();
    pollingIntervalRef.current = setInterval(() => {
      fetchData();
    }, pollInterval);
  }, [fetchData, pollInterval]);

  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const refreshData = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  useEffect(() => {
    startPolling();
    return () => stopPolling();
  }, [startPolling, stopPolling]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    isPolling,
    refreshData,
    stopPolling,
    startPolling,
    toasts,
  };
};
