import axios from "axios";
import type {
  Vehicle,
  VehicleFilters,
  PaginatedResponse,
  MarketStats,
  PriceAnalysis,
  PriceDistributionBucket,
  MakeCount,
  YearCount,
  TransmissionCount,
  MarketTrend,
  HeatmapPoint,
  ScrapingStatus,
  ScrapingSession,
} from "@/types/vehicle";

const api = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Vehicle endpoints
export async function getVehicles(
  filters: VehicleFilters = {}
): Promise<PaginatedResponse<Vehicle>> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== undefined && v !== "")
  );
  const { data } = await api.get("/vehicles", { params });
  return data;
}

export async function getVehicle(id: string): Promise<Vehicle> {
  const { data } = await api.get(`/vehicles/${id}`);
  return data;
}

export async function searchVehicles(
  query: string,
  filters: VehicleFilters = {}
): Promise<PaginatedResponse<Vehicle>> {
  const params = {
    q: query,
    ...Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== "")
    ),
  };
  const { data } = await api.get("/vehicles/search", { params });
  return data;
}

// Stats endpoints
export async function getStats(): Promise<MarketStats> {
  const { data } = await api.get("/stats");
  return data;
}

// Analytics endpoints
export async function getPriceAnalysis(params: {
  make?: string;
  model?: string;
  year?: number;
}): Promise<PriceAnalysis[]> {
  const { data } = await api.get("/analytics/price-analysis", { params });
  return data;
}

export async function getPriceDistribution(): Promise<
  PriceDistributionBucket[]
> {
  const { data } = await api.get("/analytics/price-distribution");
  return data;
}

export async function getTopMakes(): Promise<MakeCount[]> {
  const { data } = await api.get("/analytics/top-makes");
  return data;
}

export async function getYearDistribution(): Promise<YearCount[]> {
  const { data } = await api.get("/analytics/year-distribution");
  return data;
}

export async function getTransmissionBreakdown(): Promise<
  TransmissionCount[]
> {
  const { data } = await api.get("/analytics/transmission-breakdown");
  return data;
}

export async function getMarketTrends(): Promise<MarketTrend[]> {
  const { data } = await api.get("/analytics/market-trends");
  return data;
}

export async function getHeatmapData(): Promise<HeatmapPoint[]> {
  const { data } = await api.get("/analytics/heatmap");
  return data;
}

// Scraper endpoints
export async function startScraping(source?: string): Promise<ScrapingSession> {
  const { data } = await api.post("/scraper/start", { source });
  return data;
}

export async function stopScraping(): Promise<void> {
  await api.post("/scraper/stop");
}

export async function getScrapingStatus(): Promise<ScrapingStatus> {
  const { data } = await api.get("/scraper/status");
  return data;
}

export default api;
