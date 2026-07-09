import { useQuery } from "@tanstack/react-query";
import { getDAU } from "@/lib/api";

export function useDAU() {
  return useQuery({
    queryKey: ["daily-active-users"],
    queryFn: getDAU,
  });
}
