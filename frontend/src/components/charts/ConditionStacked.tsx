import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const SAMPLE_DATA = [
  { make: "Toyota", excellent: 120, good: 280, fair: 90, poor: 15 },
  { make: "Honda", excellent: 95, good: 240, fair: 85, poor: 20 },
  { make: "Ford", excellent: 80, good: 310, fair: 120, poor: 35 },
  { make: "Chevy", excellent: 70, good: 260, fair: 110, poor: 40 },
  { make: "Nissan", excellent: 55, good: 180, fair: 70, poor: 25 },
  { make: "BMW", excellent: 85, good: 120, fair: 45, poor: 10 },
  { make: "Hyundai", excellent: 60, good: 160, fair: 55, poor: 15 },
  { make: "Subaru", excellent: 75, good: 140, fair: 50, poor: 12 },
];

export function ConditionStacked() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Vehicle Condition by Make</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={SAMPLE_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="make" tick={{ fill: "#94a3b8", fontSize: 12 }} />
            <YAxis tick={{ fill: "#94a3b8" }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
            />
            <Legend />
            <Bar dataKey="excellent" stackId="a" fill="#22c55e" name="Excellent" />
            <Bar dataKey="good" stackId="a" fill="#3b82f6" name="Good" />
            <Bar dataKey="fair" stackId="a" fill="#f59e0b" name="Fair" />
            <Bar dataKey="poor" stackId="a" fill="#ef4444" name="Poor" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
