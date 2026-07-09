"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useDailyRevenue } from "@/hooks/useDailyRevenue";
import { useDAU } from "@/hooks/useDAU";
import { formatEuros, formatNumber } from "@/lib/api";
import { Euro, Users, ShoppingCart, Receipt, type LucideIcon } from "lucide-react";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  loading: boolean;
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="flex items-center gap-4 py-5">
        <div
          className="flex size-11 shrink-0 items-center justify-center rounded-xl"
          style={{ background: `color-mix(in oklch, ${color} 15%, transparent)` }}
        >
          <Icon className="size-5" style={{ color }} />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="truncate text-2xl font-semibold tabular-nums tracking-tight">
            {loading ? "—" : value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RevenueCards() {
  const revenue = useDailyRevenue();
  const dau = useDAU();

  const rows = revenue.data ?? [];
  const totalRevenue = rows.reduce((s, r) => s + r.revenue_cents, 0);
  const totalOrders = rows.reduce((s, r) => s + r.number_of_orders, 0);
  const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const dauRows = dau.data ?? [];
  const latestDAU = dauRows.length
    ? dauRows[dauRows.length - 1].daily_active_users
    : 0;

  const loading = revenue.isLoading || dau.isLoading;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Revenue"
        value={formatEuros(totalRevenue)}
        icon={Euro}
        color="var(--chart-1)"
        loading={loading}
      />
      <StatCard
        label="DAU"
        value={formatNumber(latestDAU)}
        icon={Users}
        color="var(--chart-4)"
        loading={loading}
      />
      <StatCard
        label="Orders"
        value={formatNumber(totalOrders)}
        icon={ShoppingCart}
        color="var(--chart-2)"
        loading={loading}
      />
      <StatCard
        label="AOV"
        value={formatEuros(aov)}
        icon={Receipt}
        color="var(--chart-5)"
        loading={loading}
      />
    </div>
  );
}
