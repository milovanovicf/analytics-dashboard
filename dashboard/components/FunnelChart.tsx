"use client";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { useFunnel } from "@/hooks/useFunnel";
import { formatNumber } from "@/lib/api";
import { tooltipStyle, CHART_COLORS } from "@/lib/chartStyle";

export default function FunnelChart() {
  const { data, isLoading, isError } = useFunnel();

  // Ordered by step_order: view -> cart -> checkout -> purchase
  const chartData = [...(data ?? [])]
    .sort((a, b) => a.step_order - b.step_order)
    .map((r) => ({ step: r.step, users: r.users }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conversion Funnel</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {isError && <p className="text-destructive">Failed to load funnel.</p>}
        {!isLoading && !isError && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ left: 12, right: 12, top: 16 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="step" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} width={60} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: "var(--accent)", fillOpacity: 0.4 }}
                contentStyle={tooltipStyle}
                formatter={(v) => formatNumber(Number(v))}
              />
              <Bar dataKey="users" radius={[6, 6, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
                <LabelList
                  dataKey="users"
                  position="top"
                  className="fill-foreground text-xs"
                  formatter={(v) => formatNumber(Number(v))}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
