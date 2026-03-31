import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

const SAMPLE_DATA = Array.from({ length: 20 }, (_, i) => {
  const min = i * 10000;
  const max = min + 10000;
  const count =
    i < 3 ? 30 + i * 40
    : i < 8 ? 150 + Math.round(Math.random() * 80)
    : i < 14 ? 100 - (i - 8) * 12
    : 20 - (i - 14) * 3;
  return {
    range: `${(min / 1000).toFixed(0)}k`,
    count: Math.max(5, count),
    min,
    max,
  };
});

const P25 = 45000;
const P50 = 68000;
const P75 = 110000;
const P90 = 145000;

export function MileageHistogram() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mileage Distribution with Percentiles</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={SAMPLE_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="range" tick={{ fill: "#94a3b8", fontSize: 11 }} label={{ value: "Mileage", position: "insideBottom", offset: -5, fill: "#94a3b8" }} />
            <YAxis tick={{ fill: "#94a3b8" }} label={{ value: "Count", angle: -90, position: "insideLeft", fill: "#94a3b8" }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
              formatter={(value: number) => [value, "Vehicles"]}
              labelFormatter={(label) => `Mileage: ${label}`}
            />
            <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            <ReferenceLine x="40k" stroke="#22c55e" strokeDasharray="5 5" label={{ value: "P25", fill: "#22c55e", fontSize: 10 }} />
            <ReferenceLine x="60k" stroke="#eab308" strokeDasharray="5 5" label={{ value: "P50", fill: "#eab308", fontSize: 10 }} />
            <ReferenceLine x="110k" stroke="#f97316" strokeDasharray="5 5" label={{ value: "P75", fill: "#f97316", fontSize: 10 }} />
            <ReferenceLine x="140k" stroke="#ef4444" strokeDasharray="5 5" label={{ value: "P90", fill: "#ef4444", fontSize: 10 }} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-6 mt-2 text-xs text-slate-400">
          <span className="text-green-500">P25: 45k mi</span>
          <span className="text-yellow-500">P50: 68k mi</span>
          <span className="text-orange-500">P75: 110k mi</span>
          <span className="text-red-500">P90: 145k mi</span>
        </div>
      </CardContent>
    </Card>
  );
}
