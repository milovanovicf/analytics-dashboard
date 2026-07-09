import { useQuery } from "@tanstack/react-query";
import { getDailyRevenue } from "@/lib/api";

export function useDailyRevenue(params?: { start?: string; end?: string }) {
  return useQuery({
    queryKey: ["daily-revenue", params?.start, params?.end],
    queryFn: () => getDailyRevenue(params),
  });
}
