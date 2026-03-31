import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTopMakes } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

const COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#14b8a6", "#6366f1",
  "#84cc16", "#a855f7", "#e11d48", "#0ea5e9", "#d946ef",
];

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
    { make: "Mercedes-Benz", count: 160, avg_price: 38000 },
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
          <Spinner className="h-[500px]" />
        ) : (
          <ResponsiveContainer width="100%" height={500}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 40 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
              <YAxis
                dataKey="make"
                type="category"
                tick={{ fontSize: 12, fontWeight: 500 }}
                width={90}
                className="fill-muted-foreground"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--foreground))",
                }}
                formatter={(value: number, name: string) => [
                  name === "count" ? value.toLocaleString() : `$${value.toLocaleString()}`,
                  name === "count" ? "Listings" : "Avg Price",
                ]}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={22}>
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
                <LabelList
                  dataKey="count"
                  position="right"
                  style={{ fontSize: 11, fontWeight: 600, fill: "hsl(var(--muted-foreground))" }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
