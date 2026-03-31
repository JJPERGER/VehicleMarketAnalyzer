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
  { state: "UT", count: 1850, avgPrice: 26400 },
  { state: "ID", count: 420, avgPrice: 24800 },
  { state: "NV", count: 310, avgPrice: 28100 },
  { state: "CO", count: 280, avgPrice: 29500 },
  { state: "AZ", count: 245, avgPrice: 27200 },
  { state: "WY", count: 120, avgPrice: 25600 },
  { state: "MT", count: 95, avgPrice: 26800 },
  { state: "NM", count: 85, avgPrice: 23900 },
  { state: "CA", count: 210, avgPrice: 31200 },
  { state: "OR", count: 145, avgPrice: 27600 },
].sort((a, b) => b.count - a.count);

export function GeoDistribution() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Listings by State</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={SAMPLE_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="state" tick={{ fill: "#94a3b8", fontSize: 12 }} />
            <YAxis tick={{ fill: "#94a3b8" }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
              formatter={(value: number, name: string) => {
                if (name === "avgPrice") return [`$${value.toLocaleString()}`, "Avg Price"];
                return [value, "Listings"];
              }}
            />
            <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} name="Listings" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
