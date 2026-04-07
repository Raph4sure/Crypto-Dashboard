/**
 * Toast Notification Component
 */

import React, { useEffect, useState } from "react";
import type {
    Toast as ToastType,
    ToastType as AlertType,
} from "../services/alertService";
import { X } from "lucide-react";
import styles from "./Toast.module.css";

interface ToastProps {
    toast: ToastType;
    onRemove: (id: string) => void;
}

const typeStyles: Record<AlertType, string> = {
    success: styles.success,
    error: styles.error,
    warning: styles.warning,
    info: styles.info,
};

const typeIcons: Record<AlertType, string> = {
    success: "✅",
    error: "❌",
    warning: "⚠️",
    info: "ℹ️",
};

export const Toast: React.FC<ToastProps> = ({ toast, onRemove }) => {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        if (!toast.duration) return;

        const timer = setTimeout(() => {
            setIsExiting(true);
            setTimeout(() => onRemove(toast.id), 300); // Match animation duration
        }, toast.duration);

        return () => clearTimeout(timer);
    }, [toast.id, toast.duration, onRemove]);

    const handleRemove = () => {
        setIsExiting(true);
        setTimeout(() => onRemove(toast.id), 300);
    };

    return (
        <div
            className={`${styles.toast} ${typeStyles[toast.type]} ${
                isExiting ? styles.exit : ""
            }`}
        >
            <div className={styles.content}>
                <span className={styles.icon}>{typeIcons[toast.type]}</span>
                <span className={styles.message}>{toast.message}</span>
            </div>
            <button
                className={styles.close}
                onClick={handleRemove}
                aria-label="Close notification"
            >
                <X size={16} />
            </button>
        </div>
    );
};

interface ToastContainerProps {
    toasts: ToastType[];
    onRemove: (id: string) => void;
}

/**
 * Toast Container - displays all active toasts
 */
export const ToastContainer: React.FC<ToastContainerProps> = ({
    toasts,
    onRemove,
}) => {
    return (
        <div
            className={styles.container}
            role="region"
            aria-label="Notifications"
            aria-live="polite"
        >
            {toasts.map((toast) => (
                <Toast key={toast.id} toast={toast} onRemove={onRemove} />
            ))}
        </div>
    );
};
