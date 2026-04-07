/**
 * Tracked Coins List Component
 */

import React from "react";
import { Card, CardHeader, CardBody } from "./Card";
import { Star, Trash2 } from "lucide-react";
import styles from "./TrackedCoinsList.module.css";

export interface TrackedCoin {
    id: string;
    symbol: string;
    name?: string;
    price: number;
    change24h: number;
    pinned?: boolean;
}

interface TrackedCoinsListProps {
    coins: TrackedCoin[];
    onRemove?: (id: string) => void;
    onTogglePin?: (id: string) => void;
    onClick?: (coin: TrackedCoin) => void;
    maxHeight?: boolean;
}

export const TrackedCoinsList: React.FC<TrackedCoinsListProps> = ({
    coins,
    onRemove,
    onTogglePin,
    onClick,
    maxHeight = true,
}) => {
    const sortedCoins = React.useMemo(() => {
        return [...coins].sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return b.change24h - a.change24h;
        });
    }, [coins]);

    if (coins.length === 0) {
        return (
            <Card variant="outlined">
                <CardBody className={styles.empty}>
                    <Star size={32} color="var(--text-secondary)" />
                    <p>No tracked coins yet</p>
                </CardBody>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className={styles.header}>
                <h3>Tracked Coins</h3>
                <span className={styles.count}>{coins.length}</span>
            </CardHeader>

            <CardBody
                className={`${styles.body} ${
                    maxHeight ? styles.maxHeight : ""
                }`}
            >
                <div className={styles.list}>
                    {sortedCoins.map((coin) => {
                        const isPositive = coin.change24h >= 0;

                        return (
                            <div
                                key={coin.id}
                                className={`${styles.item} ${
                                    isPositive
                                        ? styles.positive
                                        : styles.negative
                                }`}
                                onClick={() => onClick?.(coin)}
                            >
                                {/* Pin Button */}
                                {onTogglePin && (
                                    <button
                                        className={`${styles.pinBtn} ${
                                            coin.pinned ? styles.pinned : ""
                                        }`}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onTogglePin(coin.id);
                                        }}
                                        title={
                                            coin.pinned ? "Unpin" : "Pin to top"
                                        }
                                    >
                                        <Star size={16} />
                                    </button>
                                )}

                                {/* Coin Info */}
                                <div
                                    className={styles.info}
                                    onClick={() => onClick?.(coin)}
                                >
                                    <div className={styles.nameArea}>
                                        <h4 className={styles.symbol}>
                                            {coin.symbol.toUpperCase()}
                                        </h4>
                                        {coin.name && (
                                            <p className={styles.name}>
                                                {coin.name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Price Info */}
                                <div className={styles.priceArea}>
                                    <p className={styles.price}>
                                        ${coin.price.toFixed(2)}
                                    </p>
                                    <p
                                        className={`${styles.change} ${
                                            isPositive
                                                ? styles.positive
                                                : styles.negative
                                        }`}
                                    >
                                        {isPositive ? "+" : ""}
                                        {coin.change24h.toFixed(2)}%
                                    </p>
                                </div>

                                {/* Delete Button */}
                                {onRemove && (
                                    <button
                                        className={styles.deleteBtn}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemove(coin.id);
                                        }}
                                        title="Remove from tracked coins"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </CardBody>
        </Card>
    );
};
