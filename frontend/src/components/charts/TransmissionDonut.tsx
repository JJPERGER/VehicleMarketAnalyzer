import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useTransmissionBreakdown } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

const COLORS = ["#3b82f6", "#f59e0b", "#8b5cf6", "#6b7280"];

export function TransmissionDonut() {
  const { data, isLoading } = useTransmissionBreakdown();

  const fallbackData = [
    { transmission: "Automatic", count: 2800, percentage: 72 },
    { transmission: "Manual", count: 650, percentage: 17 },
    { transmission: "CVT", count: 350, percentage: 9 },
    { transmission: "Unknown", count: 100, percentage: 2 },
  ];

  const chartData = data ?? fallbackData;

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
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                label={({ transmission, percentage }) =>
                  `${transmission} ${percentage}%`
                }
                labelLine={{ strokeWidth: 1 }}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                  color: "hsl(var(--foreground))",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
