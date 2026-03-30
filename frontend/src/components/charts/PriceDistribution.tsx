import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { usePriceDistribution } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

export function PriceDistribution() {
  const { data, isLoading } = usePriceDistribution();

  const fallbackData = [
    { range: "0-5k", count: 120 },
    { range: "5-10k", count: 340 },
    { range: "10-15k", count: 520 },
    { range: "15-20k", count: 680 },
    { range: "20-25k", count: 590 },
    { range: "25-30k", count: 420 },
    { range: "30-40k", count: 310 },
    { range: "40-50k", count: 180 },
    { range: "50k+", count: 90 },
  ];

  const chartData = data ?? fallbackData;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Spinner className="h-[300px]" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="range"
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
              />
              <YAxis
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  color: "hsl(var(--foreground))",
                }}
              />
              <Bar
                dataKey="count"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
