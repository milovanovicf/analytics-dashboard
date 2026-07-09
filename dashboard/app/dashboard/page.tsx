import RevenueCards from "@/components/RevenueCards";
import RevenueChart from "@/components/RevenueChart";
import DAILineChart from "@/components/DAILineChart";
import ProductChart from "@/components/ProductChart";
import CountryChart from "@/components/CountryChart";
import FunnelChart from "@/components/FunnelChart";

export default function DashboardPage() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Analytics Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Metrics from BigQuery
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <span className="size-1.5 rounded-full bg-chart-4" />
            Live
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
        <RevenueCards />

        <div className="grid gap-6 lg:grid-cols-2">
          <RevenueChart />
          <DAILineChart />
        </div>

        <ProductChart />

        <div className="grid gap-6 lg:grid-cols-2">
          <CountryChart />
          <FunnelChart />
        </div>
      </main>
    </div>
  );
}
