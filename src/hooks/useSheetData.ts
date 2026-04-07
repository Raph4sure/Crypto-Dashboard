/**
 * Hook for managing Google Sheet data fetching and polling
 */

import { useEffect, useState, useCallback, useRef } from "react";
import type { CryptoData } from "../services/googleSheets";
import { fetchSheetData, detectChanges } from "../services/googleSheets";
import type { Toast } from "../services/alertService";
import { createToast } from "../services/alertService";

export interface UseSheetDataOptions {
    csvUrl: string;
    pollInterval?: number; // milliseconds, default 30000 (30 seconds)
    idField?: string; // field to identify unique records, default 'id'
    onDataChange?: (changes: {
        added: CryptoData[];
        removed: CryptoData[];
        modified: Array<{ old: CryptoData; new: CryptoData }>;
    }) => void;
}

export interface UseSheetDataResult {
    data: CryptoData[];
    loading: boolean;
    error: Error | null;
    lastUpdated: Date | null;
    isPolling: boolean;
    refreshData: () => Promise<void>;
    stopPolling: () => void;
    startPolling: () => void;
    toasts: Toast[];
}

/**
 * Hook to fetch and poll Google Sheet data
 */
export const useSheetData = ({
    csvUrl,
    pollInterval = 30000,
    idField = "id",
    onDataChange,
}: UseSheetDataOptions): UseSheetDataResult => {
    const [data, setData] = useState<CryptoData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [isPolling, setIsPolling] = useState(false);
    const [toasts, setToasts] = useState<Toast[]>([]);

    const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
        null
    );
    const previousDataRef = useRef<CryptoData[]>([]);

    /**
     * Add a toast notification
     */
    const addToast = useCallback((toast: Toast) => {
        setToasts((prev) => [...prev, toast]);

        // Auto-remove toast after duration
        if (toast.duration) {
            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== toast.id));
            }, toast.duration);
        }
    }, []);

    /**
     * Fetch data from Google Sheet
     */
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const newData = await fetchSheetData(csvUrl);

            // Detect changes if we have previous data
            if (previousDataRef.current.length > 0) {
                const changes = detectChanges(
                    previousDataRef.current,
                    newData,
                    idField
                );

                if (
                    changes.added.length > 0 ||
                    changes.removed.length > 0 ||
                    changes.modified.length > 0
                ) {
                    // Trigger callback if provided
                    if (onDataChange) {
                        onDataChange(changes);
                    }

                    // Add toast notifications for changes
                    if (changes.added.length > 0) {
                        addToast(
                            createToast(
                                `✨ ${changes.added.length} new item(s) added`,
                                "success",
                                3000
                            )
                        );
                    }

                    if (changes.modified.length > 0) {
                        addToast(
                            createToast(
                                `🔄 ${changes.modified.length} item(s) updated`,
                                "info",
                                3000
                            )
                        );
                    }

                    if (changes.removed.length > 0) {
                        addToast(
                            createToast(
                                `🗑️ ${changes.removed.length} item(s) removed`,
                                "warning",
                                3000
                            )
                        );
                    }
                }
            } else if (newData.length > 0) {
                // First data load
                addToast(
                    createToast(
                        `✅ Loaded ${newData.length} items`,
                        "success",
                        3000
                    )
                );
            }

            setData(newData);
            previousDataRef.current = JSON.parse(JSON.stringify(newData));
            setLastUpdated(new Date());
            setLoading(false);
        } catch (err) {
            const error =
                err instanceof Error ? err : new Error("Unknown error");
            setError(error);
            addToast(createToast(`❌ Error: ${error.message}`, "error", 5000));
            setLoading(false);
        }
    }, [csvUrl, idField, onDataChange, addToast]);

    /**
     * Start polling for data updates
     */
    const startPolling = useCallback(() => {
        if (pollingIntervalRef.current) return; // Already polling

        setIsPolling(true);

        // Fetch immediately
        fetchData();

        // Then set up polling
        pollingIntervalRef.current = setInterval(() => {
            fetchData();
        }, pollInterval);
    }, [fetchData, pollInterval]);

    /**
     * Stop polling
     */
    const stopPolling = useCallback(() => {
        if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
        }
        setIsPolling(false);
    }, []);

    /**
     * Manual refresh
     */
    const refreshData = useCallback(async () => {
        await fetchData();
    }, [fetchData]);

    /**
     * Start polling on mount, stop on unmount
     */
    useEffect(() => {
        startPolling();

        return () => {
            stopPolling();
        };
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
