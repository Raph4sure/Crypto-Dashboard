/**
 * DataTable Component - Display dynamic data from Google Sheet
 */

import React, { useMemo } from "react";
import type { CryptoData } from "../services/googleSheets";
import styles from "./DataTable.module.css";
import { Card } from "./Card";

export interface Column {
    key: string;
    label: string;
    format?: (value: any) => React.ReactNode;
    align?: "left" | "center" | "right";
    sortable?: boolean;
    width?: string;
}

interface DataTableProps {
    columns: Column[];
    data: CryptoData[];
    loading?: boolean;
    empty?: React.ReactNode;
    onRowClick?: (row: CryptoData) => void;
    maxHeight?: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({
    columns,
    data,
    loading = false,
    empty = "No data available",
    onRowClick,
    maxHeight = true,
}) => {
    const [sortKey, setSortKey] = React.useState<string | null>(null);
    const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");

    const sortedData = useMemo(() => {
        if (!sortKey) return data;

        return [...data].sort((a, b) => {
            const aVal = a[sortKey];
            const bVal = b[sortKey];

            if (aVal === bVal) return 0;
            if (aVal === null || aVal === undefined)
                return sortDir === "asc" ? 1 : -1;
            if (bVal === null || bVal === undefined)
                return sortDir === "asc" ? -1 : 1;

            if (typeof aVal === "number" && typeof bVal === "number") {
                return sortDir === "asc" ? aVal - bVal : bVal - aVal;
            }

            return sortDir === "asc"
                ? String(aVal).localeCompare(String(bVal))
                : String(bVal).localeCompare(String(aVal));
        });
    }, [data, sortKey, sortDir]);

    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortDir(sortDir === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    };

    if (loading) {
        return (
            <Card>
                <div className={styles.loading}>
                    <div className={styles.spinner} />
                    <p>Loading data...</p>
                </div>
            </Card>
        );
    }

    if (!data.length) {
        return (
            <Card>
                <div className={styles.empty}>{empty}</div>
            </Card>
        );
    }

    return (
        <Card>
            <div
                className={`${styles.tableWrapper} ${
                    maxHeight ? styles.maxHeight : ""
                }`}
            >
                <table className={styles.table}>
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    style={{ width: col.width }}
                                    className={`${styles.th} ${
                                        styles[col.align || "left"]
                                    }`}
                                    onClick={() =>
                                        col.sortable && handleSort(col.key)
                                    }
                                    role={col.sortable ? "button" : undefined}
                                    tabIndex={col.sortable ? 0 : undefined}
                                >
                                    <div className={styles.headerContent}>
                                        <span>{col.label}</span>
                                        {col.sortable && (
                                            <span
                                                className={styles.sortIndicator}
                                            >
                                                {sortKey === col.key &&
                                                    (sortDir === "asc"
                                                        ? " ↑"
                                                        : " ↓")}
                                            </span>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {sortedData.map((row, idx) => (
                            <tr
                                key={idx}
                                className={`${styles.tr} ${
                                    onRowClick ? styles.clickable : ""
                                }`}
                                onClick={() => onRowClick?.(row)}
                                role={onRowClick ? "button" : undefined}
                                tabIndex={onRowClick ? 0 : undefined}
                            >
                                {columns.map((col) => {
                                    const value = row[col.key];
                                    const formatted = col.format
                                        ? col.format(value)
                                        : value;

                                    return (
                                        <td
                                            key={`${idx}-${col.key}`}
                                            className={`${styles.td} ${
                                                styles[col.align || "left"]
                                            }`}
                                        >
                                            {formatted}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};
