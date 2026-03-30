import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
  type TooltipProps,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { usePriceDistribution } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

function generateNormalCurve(data: { range: string; count: number; min: number; max: number }[]) {
  const total = data.reduce((s, d) => s + d.count, 0);
  const mean = data.reduce((s, d, i) => s + i * d.count, 0) / total;
  const variance = data.reduce((s, d, i) => s + Math.pow(i - mean, 2) * d.count, 0) / total;
  const std = Math.sqrt(variance);
  const peak = Math.max(...data.map((d) => d.count));

  return data.map((d, i) => ({
    ...d,
    normal: Math.round(
      peak * Math.exp(-0.5 * Math.pow((i - mean) / std, 2))
    ),
  }));
}

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="rounded-lg border bg-card p-3 shadow-md text-sm">
      <p className="font-semibold text-foreground">{label}</p>
      <p className="text-muted-foreground">
        Range: ${item?.min?.toLocaleString()} - ${item?.max?.toLocaleString()}
      </p>
      <p className="text-primary font-medium">Count: {item?.count?.toLocaleString()}</p>
    </div>
  );
};

export function PriceDistribution() {
  const { data, isLoading } = usePriceDistribution();

  const fallbackData = [
    { range: "$0-3k", count: 85, min: 0, max: 3000 },
    { range: "$3-6k", count: 145, min: 3000, max: 6000 },
    { range: "$6-9k", count: 230, min: 6000, max: 9000 },
    { range: "$9-12k", count: 350, min: 9000, max: 12000 },
    { range: "$12-15k", count: 480, min: 12000, max: 15000 },
    { range: "$15-18k", count: 620, min: 15000, max: 18000 },
    { range: "$18-21k", count: 710, min: 18000, max: 21000 },
    { range: "$21-24k", count: 680, min: 21000, max: 24000 },
    { range: "$24-27k", count: 590, min: 24000, max: 27000 },
    { range: "$27-30k", count: 450, min: 27000, max: 30000 },
    { range: "$30-35k", count: 340, min: 30000, max: 35000 },
    { range: "$35-40k", count: 220, min: 35000, max: 40000 },
    { range: "$40-50k", count: 150, min: 40000, max: 50000 },
    { range: "$50-70k", count: 80, min: 50000, max: 70000 },
    { range: "$70k+", count: 35, min: 70000, max: 100000 },
  ];

  const rawData = data ?? fallbackData;
  const chartData = generateNormalCurve(rawData);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Spinner className="h-[300px]" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={chartData}>
              <defs>
                <linearGradient id="priceDistGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="range"
                tick={{ fontSize: 10 }}
                className="fill-muted-foreground"
                angle={-30}
                textAnchor="end"
                height={50}
              />
              <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="count"
                fill="url(#priceDistGrad)"
                radius={[4, 4, 0, 0]}
              />
              <Line
                type="monotone"
                dataKey="normal"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
                strokeDasharray="5 3"
                name="Normal Curve"
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
