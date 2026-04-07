/**
 * Header Component with Theme Toggle
 */

import React, { useEffect, useState, useCallback } from "react";
import { Moon, Sun } from "lucide-react";
import styles from "./Header.module.css";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showThemeToggle?: boolean;
  lastUpdated?: Date | null;
  isLoading?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title = "Crypto Dashboard",
  subtitle,
  showThemeToggle = true,
  lastUpdated,
  isLoading = false,
}) => {
  const [isDark, setIsDark] = useState(false);

  const applyTheme = useCallback((dark: boolean) => {
    const html = document.documentElement;
    if (dark) {
      html.style.colorScheme = "dark";
      html.setAttribute("data-theme", "dark");
    } else {
      html.style.colorScheme = "light";
      html.setAttribute("data-theme", "light");
    }
  }, []);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) {
      setIsDark(saved === "dark");
      applyTheme(saved === "dark");
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      setIsDark(prefersDark);
      applyTheme(prefersDark);
    }
  }, [applyTheme]);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    applyTheme(newIsDark);
    localStorage.setItem("theme", newIsDark ? "dark" : "light");
  };

  const formatLastUpdated = (date: Date | null | undefined): string => {
    if (!date) return "Never";
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>

        <div className={styles.info}>
          {lastUpdated && (
            <div
              className={`${styles.status} ${isLoading ? styles.syncing : ""}`}
            >
              {isLoading ? (
                <>
                  <span className={styles.spinner} />
                  <span className={styles.statusText}>Syncing...</span>
                </>
              ) : (
                <>
                  <span className={styles.dot} />
                  <span className={styles.statusText}>
                    Updated {formatLastUpdated(lastUpdated)}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {showThemeToggle && (
        <button
          className={styles.themeToggle}
          onClick={toggleTheme}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      )}
    </header>
  );
};

interface HeaderActionProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

export const HeaderAction: React.FC<HeaderActionProps> = ({
  icon,
  label,
  onClick,
}) => (
  <button
    className={styles.headerAction}
    onClick={onClick}
    title={label}
    aria-label={label}
  >
    {icon}
  </button>
);
