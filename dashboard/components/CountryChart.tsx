"use client";

import {
  BarChart,
  Bar,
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
import { useRevenueByCountry } from "@/hooks/useRevenueByCountry";
import { formatEuros } from "@/lib/api";
import { tooltipStyle } from "@/lib/chartStyle";

export default function CountryChart() {
  const { data, isLoading, isError } = useRevenueByCountry();

  const chartData = (data ?? []).map((r) => ({
    country: r.country,
    revenue: r.total_revenue / 100,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by Country</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {isError && <p className="text-destructive">Failed to load countries.</p>}
        {!isLoading && !isError && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ left: 12, right: 12 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="country" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fontSize: 12 }}
                width={70}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `€${v.toLocaleString()}`}
              />
              <Tooltip
                cursor={{ fill: "var(--accent)", fillOpacity: 0.4 }}
                contentStyle={tooltipStyle}
                formatter={(v) => formatEuros(Number(v) * 100)}
              />
              <Bar dataKey="revenue" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
