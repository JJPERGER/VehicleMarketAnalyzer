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
import { useTopMakes } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

export function TopMakes() {
  const { data, isLoading } = useTopMakes();

  const fallbackData = [
    { make: "Toyota", count: 450, avg_price: 22500 },
    { make: "Ford", count: 420, avg_price: 28000 },
    { make: "Honda", count: 380, avg_price: 21000 },
    { make: "Chevrolet", count: 350, avg_price: 26000 },
    { make: "Nissan", count: 280, avg_price: 19500 },
    { make: "Hyundai", count: 250, avg_price: 20000 },
    { make: "Subaru", count: 230, avg_price: 24000 },
    { make: "BMW", count: 180, avg_price: 35000 },
    { make: "Mercedes", count: 160, avg_price: 38000 },
    { make: "Jeep", count: 150, avg_price: 30000 },
    { make: "Kia", count: 140, avg_price: 19000 },
    { make: "GMC", count: 130, avg_price: 32000 },
    { make: "Dodge", count: 120, avg_price: 27000 },
    { make: "Volkswagen", count: 110, avg_price: 23000 },
    { make: "Mazda", count: 100, avg_price: 22000 },
  ];

  const chartData = (data ?? fallbackData).slice(0, 15);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Top 15 Makes</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Spinner className="h-[400px]" />
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis
                dataKey="make"
                type="category"
                tick={{ fontSize: 12 }}
                width={80}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  color: "hsl(var(--foreground))",
                }}
                formatter={(value: number, name: string) => [
                  name === "count"
                    ? value
                    : `$${value.toLocaleString()}`,
                  name === "count" ? "Count" : "Avg Price",
                ]}
              />
              <Bar
                dataKey="count"
                fill="hsl(var(--primary))"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
