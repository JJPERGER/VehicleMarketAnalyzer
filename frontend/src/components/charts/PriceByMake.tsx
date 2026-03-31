import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const SAMPLE_DATA = [
  { make: "Toyota", avgPrice: 28500 },
  { make: "Honda", avgPrice: 26200 },
  { make: "Ford", avgPrice: 32100 },
  { make: "Chevrolet", avgPrice: 31400 },
  { make: "Nissan", avgPrice: 24800 },
  { make: "BMW", avgPrice: 38900 },
  { make: "Hyundai", avgPrice: 23500 },
  { make: "Kia", avgPrice: 24100 },
  { make: "Subaru", avgPrice: 27800 },
  { make: "Mercedes", avgPrice: 42300 },
  { make: "Jeep", avgPrice: 30200 },
  { make: "Tesla", avgPrice: 41500 },
].sort((a, b) => b.avgPrice - a.avgPrice);

export function PriceByMake() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Average Price by Make</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={SAMPLE_DATA} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#94a3b8" }}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <YAxis
              dataKey="make"
              type="category"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              width={80}
            />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
              formatter={(value: number) => [`$${value.toLocaleString()}`, "Avg Price"]}
            />
            <Bar dataKey="avgPrice" fill="#f59e0b" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
