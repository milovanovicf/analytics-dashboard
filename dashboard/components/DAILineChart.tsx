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
import { useDAU } from "@/hooks/useDAU";
import { formatNumber } from "@/lib/api";
import { tooltipStyle } from "@/lib/chartStyle";

export default function DAILineChart() {
  const { data, isLoading, isError } = useDAU();

  const chartData = (data ?? []).map((r) => ({
    date: r.date,
    users: r.daily_active_users,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Active Users</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {isError && <p className="text-destructive">Failed to load DAU.</p>}
        {!isLoading && !isError && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ left: 12, right: 12 }}>
              <defs>
                <linearGradient id="dauFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-4)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--chart-4)" stopOpacity={0} />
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
              <YAxis tick={{ fontSize: 12 }} width={50} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ stroke: "var(--chart-4)", strokeOpacity: 0.3 }}
                contentStyle={tooltipStyle}
                formatter={(v) => formatNumber(Number(v))}
              />
              <Area
                type="monotone"
                dataKey="users"
                stroke="var(--chart-4)"
                strokeWidth={2.5}
                fill="url(#dauFill)"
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
