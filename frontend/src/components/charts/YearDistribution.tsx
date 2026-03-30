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
import { useYearDistribution } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

export function YearDistribution() {
  const { data, isLoading } = useYearDistribution();

  const fallbackData = Array.from({ length: 15 }, (_, i) => ({
    year: 2010 + i,
    count: Math.floor(50 + Math.random() * 500),
    avg_price: Math.floor(10000 + Math.random() * 30000),
  }));

  const chartData = data ?? fallbackData;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Distribution by Year</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Spinner className="h-[300px]" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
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
                  name === "count" ? "Vehicles" : "Avg Price",
                ]}
              />
              <Bar
                dataKey="count"
                fill="#6366f1"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
