import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useMarketTrends } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

export function PriceTrend() {
  const { data, isLoading } = useMarketTrends();

  const fallbackData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return {
      date: date.toISOString().split("T")[0],
      avg_price: Math.floor(22000 + Math.random() * 5000),
      count: Math.floor(100 + Math.random() * 200),
      new_listings: Math.floor(20 + Math.random() * 50),
    };
  });

  const chartData = data ?? fallbackData;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price Trend Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Spinner className="h-[300px]" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => {
                  const d = new Date(v);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
              />
              <YAxis
                yAxisId="price"
                tick={{ fontSize: 12 }}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <YAxis
                yAxisId="count"
                orientation="right"
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  color: "hsl(var(--foreground))",
                }}
                formatter={(value: number, name: string) => {
                  if (name === "avg_price") return [`$${value.toLocaleString()}`, "Avg Price"];
                  if (name === "new_listings") return [value, "New Listings"];
                  return [value, name];
                }}
              />
              <Legend />
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="avg_price"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                name="avg_price"
              />
              <Line
                yAxisId="count"
                type="monotone"
                dataKey="new_listings"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                name="new_listings"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
