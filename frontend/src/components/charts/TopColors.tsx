import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const SAMPLE_DATA = [
  { name: "Black", value: 420, fill: "#1a1a1a" },
  { name: "White", value: 385, fill: "#f5f5f5" },
  { name: "Silver", value: 290, fill: "#c0c0c0" },
  { name: "Gray", value: 265, fill: "#808080" },
  { name: "Blue", value: 210, fill: "#2563eb" },
  { name: "Red", value: 185, fill: "#dc2626" },
  { name: "Green", value: 95, fill: "#16a34a" },
  { name: "Brown", value: 72, fill: "#92400e" },
  { name: "Gold", value: 55, fill: "#ca8a04" },
  { name: "Orange", value: 40, fill: "#ea580c" },
];

export function TopColors() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top 10 Vehicle Colors</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={SAMPLE_DATA}
              cx="50%"
              cy="50%"
              outerRadius={120}
              dataKey="value"
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              stroke="#334155"
              strokeWidth={1}
            >
              {SAMPLE_DATA.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => [value, "Listings"]}
              contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
