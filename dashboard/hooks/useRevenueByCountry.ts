import { useQuery } from "@tanstack/react-query";
import { getRevenueByCountry } from "@/lib/api";

export function useRevenueByCountry() {
  return useQuery({
    queryKey: ["revenue-by-country"],
    queryFn: getRevenueByCountry,
  });
}
