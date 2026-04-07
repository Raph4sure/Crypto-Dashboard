/**
 * Dashboard Layout - Main dashboard component
 */

import React, { useState } from "react";
import { RefreshCw, Settings } from "lucide-react";
import { Header } from "./Header";
import { DataTable, type Column } from "./DataTable";
import { Card, CardBody, CardHeader } from "./Card";
import { Button } from "./Button";
import { useSheetData } from "../hooks/useSheetData";
import { useToast } from "../context/ToastContext";
import styles from "./Dashboard.module.css";

interface DashboardProps {
    sheetUrl: string;
    sheetGid?: string;
    title?: string;
    subtitle?: string;
}

export const Dashboard: React.FC<DashboardProps> = ({
    sheetUrl,
    sheetGid = "0",
    title = "Crypto Dashboard",
    subtitle,
}) => {
    const { addToast } = useToast();
    const [showSettings, setShowSettings] = useState(false);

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

    // Generate columns dynamically from data
    const columns: Column[] = React.useMemo(() => {
        if (data.length === 0) return [];

        const firstRow = data[0];
        return Object.keys(firstRow).map((key) => ({
            key,
            label:
                key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " "),
            sortable: true,
            format: (value: any) => {
                if (value === null || value === undefined) return "-";
                if (typeof value === "number") {
                    // Format numbers with 2 decimal places
                    if (Number.isInteger(value)) return value.toLocaleString();
                    return value.toFixed(2);
                }
                return String(value);
            },
            align: typeof firstRow[key] === "number" ? "right" : "left",
        }));
    }, [data]);

    return (
        <div className={styles.dashboard}>
            <Header
                title={title}
                subtitle={subtitle}
                lastUpdated={lastUpdated}
                isLoading={loading}
            />

            <div className={styles.controls}>
                <Button
                    variant="primary"
                    size="md"
                    onClick={refreshData}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh Now
                </Button>

                <Button
                    variant="ghost"
                    size="md"
                    onClick={() => setShowSettings(!showSettings)}
                    title="Settings"
                >
                    <Settings size={16} />
                </Button>
            </div>

            {showSettings && (
                <Card variant="outlined" className={styles.settings}>
                    <CardHeader>
                        <h3 style={{ margin: 0 }}>Data Source Settings</h3>
                    </CardHeader>
                    <CardBody>
                        <div className={styles.settingItem}>
                            <label>Google Sheet URL</label>
                            <input
                                type="text"
                                value={sheetUrl}
                                readOnly
                                className={styles.input}
                            />
                        </div>
                        <div className={styles.settingItem}>
                            <label>Sheet ID (GID)</label>
                            <input
                                type="text"
                                value={sheetGid}
                                readOnly
                                className={styles.input}
                            />
                        </div>
                        <div className={styles.settingItem}>
                            <label>Refresh Interval</label>
                            <p className={styles.info}>Every 30 seconds</p>
                        </div>
                        {csvUrl && (
                            <div className={styles.settingItem}>
                                <label>CSV Export URL</label>
                                <a
                                    href={csvUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.link}
                                >
                                    Open in new tab
                                </a>
                            </div>
                        )}
                    </CardBody>
                </Card>
            )}

            {error && (
                <Card variant="outlined" className={styles.error}>
                    <CardBody>
                        <p className={styles.errorText}>
                            ❌ Error loading data: {error.message}
                        </p>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={refreshData}
                        >
                            Retry
                        </Button>
                    </CardBody>
                </Card>
            )}

            <div className={styles.content}>
                {columns.length > 0 ? (
                    <DataTable
                        columns={columns}
                        data={data}
                        loading={loading}
                        onRowClick={(row) => {
                            console.log("Row clicked:", row);
                        }}
                        maxHeight
                    />
                ) : (
                    <Card>
                        <CardBody className={styles.empty}>
                            {loading ? (
                                <div className={styles.spinner}>
                                    <div />
                                </div>
                            ) : (
                                <p>
                                    No data to display. Check your Google Sheet
                                    URL and settings.
                                </p>
                            )}
                        </CardBody>
                    </Card>
                )}
            </div>

            <footer className={styles.footer}>
                <p>
                    Data refreshes automatically every 30 seconds.{" "}
                    {lastUpdated && (
                        <>
                            Last updated:{" "}
                            <strong>
                                {lastUpdated.toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                })}
                            </strong>
                        </>
                    )}
                </p>
            </footer>
        </div>
    );
};
