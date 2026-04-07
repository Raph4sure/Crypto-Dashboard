/**
 * Toast Context and Provider for global alert management
 */

import React, { createContext, useContext, useState, useCallback } from "react";
import type { Toast, ToastType } from "../services/alertService";
import { createToast } from "../services/alertService";

interface ToastContextType {
    toasts: Toast[];
    addToast: (message: string, type?: ToastType, duration?: number) => void;
    removeToast: (id: string) => void;
    clearToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback(
        (message: string, type: ToastType = "info", duration = 4000) => {
            const toast = createToast(message, type, duration);
            setToasts((prev) => [...prev, toast]);

            if (duration) {
                setTimeout(() => {
                    removeToast(toast.id);
                }, duration);
            }
        },
        []
    );

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const clearToasts = useCallback(() => {
        setToasts([]);
    }, []);

    return (
        <ToastContext.Provider
            value={{ toasts, addToast, removeToast, clearToasts }}
        >
            {children}
        </ToastContext.Provider>
    );
};

export const useToast = (): ToastContextType => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
};
