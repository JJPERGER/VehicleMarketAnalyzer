import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ZAxis,
  ResponsiveContainer,
} from "recharts";

const SAMPLE_DATA = Array.from({ length: 20 }, (_, i) => {
  const year = 2005 + i;
  const basePrice = 5000 + (year - 2005) * 2200;
  const count = Math.round(50 + Math.random() * 300);
  return {
    year,
    avgPrice: Math.round(basePrice + Math.random() * 8000),
    count,
  };
});

export function PriceVsYear() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Price vs Year (Bubble = Listing Count)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="year"
              type="number"
              domain={[2005, 2025]}
              tick={{ fill: "#94a3b8" }}
              name="Year"
            />
            <YAxis
              dataKey="avgPrice"
              type="number"
              tick={{ fill: "#94a3b8" }}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              name="Avg Price"
            />
            <ZAxis dataKey="count" range={[60, 600]} name="Listings" />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
              formatter={(value: number, name: string) => {
                if (name === "Avg Price") return [`$${value.toLocaleString()}`, name];
                return [value, name];
              }}
            />
            <Scatter data={SAMPLE_DATA} fill="#8b5cf6" fillOpacity={0.7} />
          </ScatterChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
