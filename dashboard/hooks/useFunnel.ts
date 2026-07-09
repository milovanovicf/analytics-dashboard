import { useQuery } from "@tanstack/react-query";
import { getFunnel } from "@/lib/api";

export function useFunnel() {
  return useQuery({
    queryKey: ["funnel"],
    queryFn: getFunnel,
  });
}
