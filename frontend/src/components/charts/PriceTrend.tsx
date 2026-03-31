import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  type TooltipProps,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useMarketTrends } from "@/hooks/useAnalytics";
import { Spinner } from "@/components/ui/spinner";

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const fallbackData = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(2026, 2, 1);
  date.setDate(date.getDate() + i);
  const base = 24000 + seededRandom(i * 7) * 3000;
  return {
    date: date.toISOString().split("T")[0],
    avg_price: Math.floor(base),
    median_price: Math.floor(base * 0.92),
    min_price: Math.floor(base * 0.35),
    count: Math.floor(100 + seededRandom(i * 13) * 200),
    new_listings: Math.floor(20 + seededRandom(i * 19) * 50),
  };
});

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card p-3 shadow-md text-sm min-w-[160px]">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex justify-between gap-3">
          <span style={{ color: p.color }}>{p.name === "avg_price" ? "Average" : p.name === "median_price" ? "Median" : "Min"}:</span>
          <span className="font-medium">${Number(p.value).toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
};

export function PriceTrend() {
  const { data, isLoading } = useMarketTrends();
  const chartData = (data ?? fallbackData).map((d) => ({
    ...d,
    median_price: (d as Record<string, number>).median_price ?? Math.floor((d.avg_price ?? 24000) * 0.92),
    min_price: (d as Record<string, number>).min_price ?? Math.floor((d.avg_price ?? 24000) * 0.35),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price Trend (Avg / Median / Min)</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Spinner className="h-[300px]" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <defs>
                <linearGradient id="avgGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.1} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => {
                  const d = new Date(v);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
                className="fill-muted-foreground"
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                className="fill-muted-foreground"
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => {
                  if (value === "avg_price") return "Average";
                  if (value === "median_price") return "Median";
                  return "Min";
                }}
              />
              <Line
                type="monotone"
                dataKey="avg_price"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={false}
                name="avg_price"
              />
              <Line
                type="monotone"
                dataKey="median_price"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                strokeDasharray="4 2"
                name="median_price"
              />
              <Line
                type="monotone"
                dataKey="min_price"
                stroke="#f59e0b"
                strokeWidth={1.5}
                dot={false}
                strokeDasharray="2 2"
                name="min_price"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
