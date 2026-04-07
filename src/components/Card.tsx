/**
 * Card Component - Reusable container with responsive padding
 */

import React from "react";
import styles from "./Card.module.css";

interface CardProps {
    children: React.ReactNode;
    className?: string;
    variant?: "default" | "elevated" | "outlined";
    clickable?: boolean;
    onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
    children,
    className = "",
    variant = "default",
    clickable = false,
    onClick,
}) => {
    return (
        <div
            className={`${styles.card} ${styles[variant]} ${
                clickable ? styles.clickable : ""
            } ${className}`}
            onClick={onClick}
            role={clickable ? "button" : undefined}
            tabIndex={clickable ? 0 : undefined}
            onKeyDown={
                clickable
                    ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                              onClick?.();
                          }
                      }
                    : undefined
            }
        >
            {children}
        </div>
    );
};

interface CardHeaderProps {
    children: React.ReactNode;
    className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
    children,
    className = "",
}) => <div className={`${styles.header} ${className}`}>{children}</div>;

interface CardBodyProps {
    children: React.ReactNode;
    className?: string;
}

export const CardBody: React.FC<CardBodyProps> = ({
    children,
    className = "",
}) => <div className={`${styles.body} ${className}`}>{children}</div>;

interface CardFooterProps {
    children: React.ReactNode;
    className?: string;
}

export const CardFooter: React.FC<CardFooterProps> = ({
    children,
    className = "",
}) => <div className={`${styles.footer} ${className}`}>{children}</div>;
