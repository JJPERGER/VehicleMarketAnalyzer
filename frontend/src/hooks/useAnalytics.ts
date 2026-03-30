import { useQuery } from "@tanstack/react-query";
import {
  getPriceAnalysis,
  getPriceDistribution,
  getTopMakes,
  getYearDistribution,
  getTransmissionBreakdown,
  getMarketTrends,
  getHeatmapData,
} from "@/services/api";

export function usePriceAnalysis(params: {
  make?: string;
  model?: string;
  year?: number;
} = {}) {
  return useQuery({
    queryKey: ["priceAnalysis", params],
    queryFn: () => getPriceAnalysis(params),
  });
}

export function usePriceDistribution() {
  return useQuery({
    queryKey: ["priceDistribution"],
    queryFn: getPriceDistribution,
  });
}

export function useTopMakes() {
  return useQuery({
    queryKey: ["topMakes"],
    queryFn: getTopMakes,
  });
}

export function useYearDistribution() {
  return useQuery({
    queryKey: ["yearDistribution"],
    queryFn: getYearDistribution,
  });
}

export function useTransmissionBreakdown() {
  return useQuery({
    queryKey: ["transmissionBreakdown"],
    queryFn: getTransmissionBreakdown,
  });
}

export function useMarketTrends() {
  return useQuery({
    queryKey: ["marketTrends"],
    queryFn: getMarketTrends,
  });
}

export function useHeatmapData() {
  return useQuery({
    queryKey: ["heatmapData"],
    queryFn: getHeatmapData,
  });
}
