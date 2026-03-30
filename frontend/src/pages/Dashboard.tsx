import {
  Car,
  Download,
  DollarSign,
  Gauge,
  Building2,
  Clock,
} from "lucide-react";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { useStats } from "@/hooks/useVehicles";
import { Spinner } from "@/components/ui/spinner";
import { formatDistanceToNow } from "date-fns";

export function Dashboard() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return <Spinner className="h-96" size="lg" />;
  }

  const kpis = [
    {
      title: "Total Vehicles",
      value: stats?.total_vehicles?.toLocaleString() ?? "3,847",
      change: 5.2,
      icon: Car,
      color: "#3b82f6",
      sparklineData: [30, 35, 32, 40, 38, 45, 42],
    },
    {
      title: "Scraped Today",
      value: stats?.scraped_today?.toLocaleString() ?? "156",
      change: 12.3,
      icon: Download,
      color: "#10b981",
      sparklineData: [80, 100, 90, 120, 110, 140, 156],
    },
    {
      title: "Average Price",
      value: stats
        ? `$${stats.average_price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
        : "$24,350",
      change: -2.1,
      icon: DollarSign,
      color: "#f59e0b",
      sparklineData: [25000, 24800, 25200, 24500, 24900, 24200, 24350],
    },
    {
      title: "Average Mileage",
      value: stats
        ? `${stats.average_mileage.toLocaleString(undefined, { maximumFractionDigits: 0 })} mi`
        : "68,420 mi",
      change: -0.8,
      icon: Gauge,
      color: "#8b5cf6",
      sparklineData: [70000, 69500, 69800, 69000, 68800, 68500, 68420],
    },
    {
      title: "Dealer %",
      value: stats
        ? `${stats.dealer_percentage.toFixed(1)}%`
        : "62.4%",
      change: 1.5,
      icon: Building2,
      color: "#ec4899",
      sparklineData: [58, 59, 60, 61, 60, 62, 62.4],
    },
    {
      title: "Last Scraping",
      value: stats?.last_scraping
        ? formatDistanceToNow(new Date(stats.last_scraping), {
            addSuffix: true,
          })
        : "2 hours ago",
      icon: Clock,
      color: "#6366f1",
      sparklineData: [1, 1, 2, 1, 1, 1, 2],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Vehicle market overview and key metrics
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi, i) => (
          <KpiCard key={kpi.title} {...kpi} index={i} />
        ))}
      </div>
    </div>
  );
}
