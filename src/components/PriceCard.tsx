/**
 * Price Card Component - Display individual crypto with price, chart, and details
 */

import React from "react";
import { Card, CardBody } from "./Card";
import { TrendingUp, TrendingDown } from "lucide-react";
import styles from "./PriceCard.module.css";

export interface CryptoPriceData {
    id: string;
    symbol: string;
    name?: string;
    logo?: string;
    price: number;
    change24h: number;
    marketCap?: number;
    volume24h?: number;
    timestamp?: string;
    high24h?: number;
    low24h?: number;
}

interface PriceCardProps {
    crypto: CryptoPriceData;
    onClick?: () => void;
    showDetails?: boolean;
}

const formatLargeNumber = (num: number | undefined): string => {
    if (!num) return "-";
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
};

export const PriceCard: React.FC<PriceCardProps> = ({
    crypto,
    onClick,
    showDetails = true,
}) => {
    const isPositive = crypto.change24h >= 0;
    const changeColor = isPositive ? "positive" : "negative";

    return (
        <Card
            variant="elevated"
            clickable={!!onClick}
            onClick={onClick}
            className={styles.priceCard}
        >
            <CardBody className={styles.body}>
                {/* Header with logo, symbol, and price */}
                <div className={styles.header}>
                    <div className={styles.logoSection}>
                        {crypto.logo && (
                            <img
                                src={crypto.logo}
                                alt={crypto.symbol}
                                className={styles.logo}
                            />
                        )}
                        <div className={styles.symbolGroup}>
                            <h3 className={styles.symbol}>
                                {crypto.symbol.toUpperCase()}
                            </h3>
                            {crypto.name && (
                                <p className={styles.name}>{crypto.name}</p>
                            )}
                        </div>
                    </div>

                    <div className={styles.priceSection}>
                        <p className={styles.price}>
                            ${crypto.price.toFixed(2)}
                        </p>
                        <div
                            className={`${styles.change} ${styles[changeColor]}`}
                        >
                            {isPositive ? (
                                <TrendingUp size={16} />
                            ) : (
                                <TrendingDown size={16} />
                            )}
                            <span>
                                {Math.abs(crypto.change24h).toFixed(2)}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Details grid */}
                {showDetails && (
                    <div className={styles.details}>
                        {crypto.marketCap && (
                            <div className={styles.detailItem}>
                                <p className={styles.label}>Market Cap</p>
                                <p className={styles.value}>
                                    {formatLargeNumber(crypto.marketCap)}
                                </p>
                            </div>
                        )}

                        {crypto.volume24h && (
                            <div className={styles.detailItem}>
                                <p className={styles.label}>24h Volume</p>
                                <p className={styles.value}>
                                    {formatLargeNumber(crypto.volume24h)}
                                </p>
                            </div>
                        )}

                        {/* {crypto.high24h && (
                            <div className={styles.detailItem}>
                                <p className={styles.label}>24h High</p>
                                <p className={styles.value}>
                                    ${crypto.high24h.toFixed(2)}
                                </p>
                            </div>
                        )} */}

                        {/* {crypto.low24h && (
                            <div className={styles.detailItem}>
                                <p className={styles.label}>24h Low</p>
                                <p className={styles.value}>
                                    ${crypto.low24h.toFixed(2)}
                                </p>
                            </div>
                        )} */}

                        {crypto.timestamp && (
                            <div className={styles.detailItem}>
                                <p className={styles.label}>Updated</p>
                                <p className={styles.value}>
                                    {new Date(
                                        crypto.timestamp
                                    ).toLocaleTimeString()}
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </CardBody>
        </Card>
    );
};
