import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const SAMPLE_DATA = [
  { drivetrain: "FWD", count: 1420, fullMark: 1500 },
  { drivetrain: "AWD", count: 980, fullMark: 1500 },
  { drivetrain: "RWD", count: 620, fullMark: 1500 },
  { drivetrain: "4WD", count: 827, fullMark: 1500 },
];

export function DrivetrainRadar() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Drivetrain Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <RadarChart data={SAMPLE_DATA} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="drivetrain" tick={{ fill: "#94a3b8", fontSize: 14 }} />
            <PolarRadiusAxis tick={{ fill: "#64748b", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
              formatter={(value: number) => [value, "Vehicles"]}
            />
            <Radar
              name="Vehicles"
              dataKey="count"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.3}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
