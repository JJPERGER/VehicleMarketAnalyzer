import { PriceDistribution } from "@/components/charts/PriceDistribution";
import { TopMakes } from "@/components/charts/TopMakes";
import { PriceVsMileage } from "@/components/charts/PriceVsMileage";
import { YearDistribution } from "@/components/charts/YearDistribution";
import { TransmissionDonut } from "@/components/charts/TransmissionDonut";
import { PriceTrend } from "@/components/charts/PriceTrend";

export function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Market charts and data visualizations
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PriceDistribution />
        <TransmissionDonut />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PriceTrend />
        <YearDistribution />
      </div>

      <TopMakes />

      <PriceVsMileage />
    </div>
  );
}
