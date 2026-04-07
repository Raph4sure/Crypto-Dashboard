/**
 * Alert Section Component - Display price alerts and market events
 */

import React from "react";
import { Card, CardHeader, CardBody } from "./Card";
import { AlertCircle, TrendingUp, TrendingDown, Zap } from "lucide-react";
import type { PriceAlert } from "../services/priceAlertService";
import styles from "./AlertSection.module.css";

interface AlertSectionProps {
    alerts: PriceAlert[];
    onClear?: () => void;
    maxAlerts?: number;
}

export const AlertSection: React.FC<AlertSectionProps> = ({
    alerts,
    onClear,
    maxAlerts = 5,
}) => {
    const displayAlerts = alerts.slice(0, maxAlerts);

    const getSeverityClass = (severity: string) => {
        switch (severity) {
            case "danger":
                return styles.danger;
            case "warning":
                return styles.warning;
            case "info":
                return styles.info;
            default:
                return styles.info;
        }
    };

    const getAlertIcon = (type: string) => {
        switch (type) {
            case "bull":
                return <TrendingUp size={20} />;
            case "bear":
                return <TrendingDown size={20} />;
            case "volume_spike":
                return <Zap size={20} />;
            default:
                return <AlertCircle size={20} />;
        }
    };

    if (displayAlerts.length === 0) {
        return (
            <Card variant="outlined">
                <CardBody className={styles.empty}>
                    <AlertCircle size={32} color="var(--text-secondary)" />
                    <p>No active alerts</p>
                </CardBody>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className={styles.header}>
                <div className={styles.title}>
                    <AlertCircle size={20} />
                    <h3>Market Alerts</h3>
                    {alerts.length > maxAlerts && (
                        <span className={styles.badge}>{alerts.length}</span>
                    )}
                </div>
                {onClear && displayAlerts.length > 0 && (
                    <button className={styles.clearBtn} onClick={onClear}>
                        Clear
                    </button>
                )}
            </CardHeader>

            <CardBody className={styles.body}>
                <div className={styles.alertsList}>
                    {displayAlerts.map((alert) => (
                        <div
                            key={alert.id}
                            className={`${styles.alert} ${getSeverityClass(
                                alert.severity
                            )}`}
                        >
                            <div className={styles.alertIcon}>
                                {getAlertIcon(alert.type)}
                            </div>

                            <div className={styles.alertContent}>
                                <div className={styles.alertHeader}>
                                    <h4 className={styles.symbol}>
                                        {alert.symbol}
                                    </h4>
                                    <span className={styles.time}>
                                        {new Date(
                                            alert.timestamp
                                        ).toLocaleTimeString()}
                                    </span>
                                </div>
                                <p className={styles.message}>
                                    {alert.message}
                                </p>
                                <div className={styles.details}>
                                    <span className={styles.price}>
                                        ${alert.price.toFixed(2)}
                                    </span>
                                    <span className={styles.change}>
                                        {alert.changePercent >= 0 ? "+" : ""}
                                        {alert.changePercent.toFixed(2)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardBody>
        </Card>
    );
};
