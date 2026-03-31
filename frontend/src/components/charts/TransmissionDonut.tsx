import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTransmissionBreakdown } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

const COLORS = ["#3b82f6", "#f59e0b", "#8b5cf6", "#6b7280"];

const RADIAN = Math.PI / 180;

function renderCenterLabel(viewBox: { cx: number; cy: number }, total: number) {
  const { cx, cy } = viewBox;
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central">
      <tspan x={cx} dy="-0.5em" className="fill-foreground text-2xl font-bold">
        {total.toLocaleString()}
      </tspan>
      <tspan x={cx} dy="1.5em" className="fill-muted-foreground text-xs">
        Total
      </tspan>
    </text>
  );
}

function renderCustomLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percentage,
}: {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percentage: number;
}) {
  const radius = innerRadius + (outerRadius - innerRadius) * 1.4;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      className="fill-muted-foreground text-xs font-medium"
    >
      {`${percentage}%`}
    </text>
  );
}

export function TransmissionDonut() {
  const { data, isLoading } = useTransmissionBreakdown();

  const fallbackData = [
    { transmission: "Automatic", count: 2800, percentage: 72 },
    { transmission: "Manual", count: 650, percentage: 17 },
    { transmission: "CVT", count: 350, percentage: 9 },
    { transmission: "Unknown", count: 100, percentage: 2 },
  ];

  const chartData = data ?? fallbackData;
  const total = chartData.reduce((s, d) => s + d.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Transmission Types</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Spinner className="h-[300px]" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="transmission"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}
                label={renderCustomLabel}
                labelLine={{ strokeWidth: 1, stroke: "hsl(var(--muted-foreground))" }}
              >
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Pie
                data={[{ value: 1 }]}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={0}
                outerRadius={0}
                fill="none"
                label={(props) => renderCenterLabel(props.viewBox, total)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--foreground))",
                }}
                formatter={(value: number) => [value.toLocaleString(), "Vehicles"]}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                formatter={(value) => (
                  <span className="text-sm text-muted-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
