export interface Location {
  city: string;
  state: string;
  zip?: string;
  latitude?: number;
  longitude?: number;
}

export interface Seller {
  id: string;
  name: string;
  type: "dealer" | "private";
  rating?: number;
  phone?: string;
  website?: string;
}

export interface Listing {
  id: string;
  url: string;
  source: string;
  listed_date: string;
  scraped_at: string;
  status: "active" | "sold" | "expired";
}

export interface Vehicle {
  id: string;
  vin?: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  transmission: "automatic" | "manual" | "cvt" | "unknown";
  fuel_type?: string;
  body_style?: string;
  exterior_color?: string;
  interior_color?: string;
  engine?: string;
  drivetrain?: string;
  title_status?: string;
  description?: string;
  image_urls?: string[];
  location: Location;
  seller: Seller;
  listing: Listing;
  created_at: string;
  updated_at: string;
}

export interface VehicleFilters {
  page?: number;
  page_size?: number;
  make?: string;
  model?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  mileage_min?: number;
  mileage_max?: number;
  transmission?: string;
  fuel_type?: string;
  body_style?: string;
  seller_type?: string;
  city?: string;
  state?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface MarketStats {
  total_vehicles: number;
  scraped_today: number;
  average_price: number;
  median_price: number;
  average_mileage: number;
  dealer_percentage: number;
  last_scraping: string;
  total_makes: number;
  total_models: number;
  price_range: { min: number; max: number };
  mileage_range: { min: number; max: number };
}

export interface PriceAnalysis {
  make: string;
  model?: string;
  year?: number;
  avg_price: number;
  median_price: number;
  min_price: number;
  max_price: number;
  count: number;
  price_trend: { date: string; avg_price: number }[];
}

export interface PriceDistributionBucket {
  range: string;
  count: number;
  min: number;
  max: number;
}

export interface MakeCount {
  make: string;
  count: number;
  avg_price: number;
}

export interface YearCount {
  year: number;
  count: number;
  avg_price: number;
}

export interface TransmissionCount {
  transmission: string;
  count: number;
  percentage: number;
}

export interface MarketTrend {
  date: string;
  avg_price: number;
  count: number;
  new_listings: number;
}

export interface HeatmapPoint {
  latitude: number;
  longitude: number;
  count: number;
  avg_price: number;
}

export interface ScrapingSession {
  id: string;
  status: "running" | "completed" | "failed" | "stopped";
  started_at: string;
  finished_at?: string;
  pages_scraped: number;
  items_scraped: number;
  errors: number;
  source: string;
}

export interface ScrapingStatus {
  is_running: boolean;
  current_session?: ScrapingSession;
  recent_sessions: ScrapingSession[];
}

export interface ScrapingLogEntry {
  timestamp: string;
  level: "info" | "warning" | "error";
  message: string;
}
