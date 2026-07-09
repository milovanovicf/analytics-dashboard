"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { useDailyRevenue } from "@/hooks/useDailyRevenue";
import { formatEuros } from "@/lib/api";
import { tooltipStyle } from "@/lib/chartStyle";

export default function RevenueChart() {
  const { data, isLoading, isError } = useDailyRevenue();

  const chartData = (data ?? []).map((r) => ({
    date: r.date,
    revenue: r.revenue_cents / 100,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Trend</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {isError && <p className="text-destructive">Failed to load revenue.</p>}
        {!isLoading && !isError && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ left: 12, right: 12 }}>
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                minTickGap={24}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                width={70}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `€${v.toLocaleString()}`}
              />
              <Tooltip
                cursor={{ stroke: "var(--chart-1)", strokeOpacity: 0.3 }}
                contentStyle={tooltipStyle}
                formatter={(v) => formatEuros(Number(v) * 100)}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                fill="url(#revFill)"
                dot={false}
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
