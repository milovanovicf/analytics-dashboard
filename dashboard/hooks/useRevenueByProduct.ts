import { useQuery } from "@tanstack/react-query";
import { getRevenueByProduct } from "@/lib/api";

export function useRevenueByProduct(limit = 10) {
  return useQuery({
    queryKey: ["revenue-by-product", limit],
    queryFn: () => getRevenueByProduct(limit),
  });
}
