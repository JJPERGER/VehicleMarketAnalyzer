import { useQuery } from "@tanstack/react-query";
import { getVehicles, getVehicle, getStats, searchVehicles } from "@/services/api";
import type { VehicleFilters } from "@/types/vehicle";

export function useVehicles(filters: VehicleFilters = {}) {
  return useQuery({
    queryKey: ["vehicles", filters],
    queryFn: () => getVehicles(filters),
    placeholderData: (prev) => prev,
  });
}

export function useVehicle(id: string) {
  return useQuery({
    queryKey: ["vehicle", id],
    queryFn: () => getVehicle(id),
    enabled: !!id,
  });
}

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: getStats,
    refetchInterval: 30000,
  });
}

export function useSearchVehicles(query: string, filters: VehicleFilters = {}) {
  return useQuery({
    queryKey: ["search", query, filters],
    queryFn: () => searchVehicles(query, filters),
    enabled: query.length >= 2,
    placeholderData: (prev) => prev,
  });
}
