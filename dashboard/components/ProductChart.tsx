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
import { useRevenueByProduct } from "@/hooks/useRevenueByProduct";
import { formatEuros } from "@/lib/api";
import { tooltipStyle } from "@/lib/chartStyle";

export default function ProductChart() {
  const { data, isLoading, isError } = useRevenueByProduct(10);

  const chartData = (data ?? []).map((r) => ({
    name: r.name,
    revenue: r.total_revenue / 100,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by Product</CardTitle>
      </CardHeader>
      <CardContent className="h-96">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {isError && <p className="text-destructive">Failed to load products.</p>}
        {!isLoading && !isError && (
          <ResponsiveContainer width="100%" height="100%">
            {/* Horizontal bar chart: layout="vertical" */}
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ left: 24, right: 24 }}
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                type="number"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `€${v.toLocaleString()}`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 12 }}
                width={140}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "var(--accent)", fillOpacity: 0.4 }}
                contentStyle={tooltipStyle}
                formatter={(v) => formatEuros(Number(v) * 100)}
              />
              <Bar dataKey="revenue" fill="var(--chart-1)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
