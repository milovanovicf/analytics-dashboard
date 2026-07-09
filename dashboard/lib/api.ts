// API layer: one function per FastAPI endpoint.
// getX() -> fetch(...) -> return json. Hooks call these via TanStack Query.

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

// ---- Response types (mirror the BigQuery `metrics` tables) ----

export interface DailyRevenue {
  date: string; // ISO date
  revenue_cents: number;
  number_of_orders: number;
  average_order_value: number | null; // cents
}

export interface DailyActiveUsers {
  date: string;
  daily_active_users: number;
}

export interface FunnelStep {
  step_order: number;
  step: string;
  users: number;
}

export interface RevenueByCountry {
  country: string;
  total_revenue: number; // cents
}

export interface RevenueByProduct {
  name: string;
  product_id: number;
  total_qty_sold: number;
  total_revenue: number; // cents
}

// ---- Generic fetch helper ----

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// ---- One getter per endpoint ----

export function getDailyRevenue(params?: {
  start?: string;
  end?: string;
}): Promise<DailyRevenue[]> {
  const q = new URLSearchParams();
  if (params?.start) q.set("start", params.start);
  if (params?.end) q.set("end", params.end);
  const qs = q.toString();
  return getJSON<DailyRevenue[]>(
    `/metrics/daily-revenue${qs ? `?${qs}` : ""}`
  );
}

export function getDAU(): Promise<DailyActiveUsers[]> {
  return getJSON<DailyActiveUsers[]>("/metrics/daily-active-users");
}

export function getFunnel(): Promise<FunnelStep[]> {
  return getJSON<FunnelStep[]>("/metrics/funnel");
}

export function getRevenueByCountry(): Promise<RevenueByCountry[]> {
  return getJSON<RevenueByCountry[]>("/metrics/revenue-by-country");
}

export function getRevenueByProduct(limit = 10): Promise<RevenueByProduct[]> {
  return getJSON<RevenueByProduct[]>(
    `/metrics/revenue-by-product?limit=${limit}`
  );
}

// ---- Display helpers ----

/** cents -> "€1,234.56" */
export function formatEuros(cents: number | null | undefined): string {
  const value = (cents ?? 0) / 100;
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function formatNumber(n: number | null | undefined): string {
  return new Intl.NumberFormat("en-IE").format(n ?? 0);
}
