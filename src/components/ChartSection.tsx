/**
 * Chart Section Component - Display price charts for cryptos
 */

import React, { useMemo } from "react";
import { Card, CardHeader, CardBody } from "./Card";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";
import { TrendingUp } from "lucide-react";
import styles from "./ChartSection.module.css";

export interface ChartDataPoint {
    timestamp: string | number;
    symbol: string;
    price: number;
    [key: string]: any;
}

interface ChartSectionProps {
    data: ChartDataPoint[];
    cryptoSymbols?: string[];
    title?: string;
    height?: number;
    type?: "line" | "area";
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className={styles.tooltip}>
                <p className={styles.tooltipLabel}>
                    {new Date(label).toLocaleTimeString()}
                </p>
                {payload.map((entry: any, index: number) => (
                    <p key={index} style={{ color: entry.color }}>
                        {entry.name}: ${entry.value.toFixed(2)}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const COLORS = [
    "#818cf8", // primary
    "#ec4899", // secondary
    "#10b981", // success
    "#f59e0b", // warning
    "#3b82f6", // info
    "#8b5cf6", // purple
];

export const ChartSection: React.FC<ChartSectionProps> = ({
    data,
    cryptoSymbols,
    title = "Price Chart",
    height = 300,
    type = "area",
}) => {
    // Get unique symbols from data if not provided
    const symbols = useMemo(() => {
        if (cryptoSymbols && cryptoSymbols.length > 0) {
            return cryptoSymbols;
        }
        if (data.length === 0) return [];
        return Array.from(new Set(data.map((d) => d.symbol)));
    }, [data, cryptoSymbols]);

    if (data.length === 0) {
        return (
            <Card variant="outlined">
                <CardBody className={styles.empty}>
                    <TrendingUp size={32} color="var(--text-secondary)" />
                    <p>No chart data available</p>
                </CardBody>
            </Card>
        );
    }

    const ChartComponent = type === "area" ? AreaChart : LineChart;
    const LineOrAreaElement = type === "area" ? Area : Line;

    return (
        <Card>
            <CardHeader className={styles.header}>
                <div className={styles.title}>
                    <TrendingUp size={20} />
                    <h3>{title}</h3>
                </div>
            </CardHeader>

            <CardBody className={styles.body}>
                <ResponsiveContainer width="100%" height={height}>
                    <ChartComponent
                        data={data}
                        margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--border)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="timestamp"
                            stroke="var(--border)"
                            style={{ fontSize: "var(--font-xs)" }}
                            tick={{ fill: "var(--text-secondary)" }}
                            tickFormatter={(value: any) =>
                                new Date(value).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })
                            }
                        />
                        <YAxis
                            stroke="var(--text-secondary)"
                            style={{ fontSize: "var(--font-xs)" }}
                            tick={{ fill: "var(--text-secondary)" }}
                            label={{
                                value: "Price (USD)",
                                angle: -90,
                                position: "insideBottomLeft",
                                offset: 10,
                                fill: "var(--text-secondary)",
                            }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                            wrapperStyle={{ paddingTop: "var(--space-md)" }}
                            iconType="line"
                            formatter={(value) => value.toUpperCase()}
                        />

                        {symbols.map((symbol, idx) => (
                            <LineOrAreaElement
                                key={symbol}
                                type="monotone"
                                dataKey={`${symbol}-price`}
                                name={symbol}
                                stroke={COLORS[idx % COLORS.length]}
                                fill={COLORS[idx % COLORS.length]}
                                dot={false}
                                isAnimationActive={false}
                                strokeWidth={2}
                                {...(type === "area" && { fillOpacity: 0.3 })}
                            />
                        ))}
                    </ChartComponent>
                </ResponsiveContainer>
            </CardBody>
        </Card>
    );
};
