import { useState, useMemo } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
  Legend,
  ReferenceLine,
  type TooltipProps,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface DataPoint {
  mileage: number;
  price: number;
  make: string;
}

const MAKE_COLORS: Record<string, string> = {
  Toyota: "#3b82f6",
  Ford: "#ef4444",
  Honda: "#10b981",
  Chevrolet: "#f59e0b",
  BMW: "#8b5cf6",
  Nissan: "#ec4899",
  Hyundai: "#06b6d4",
  Other: "#6b7280",
};

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const fallbackData: DataPoint[] = Array.from({ length: 200 }, (_, i) => {
  const makes = ["Toyota", "Ford", "Honda", "Chevrolet", "BMW", "Nissan", "Hyundai"];
  const make = makes[Math.floor(seededRandom(i * 17) * makes.length)];
  const mileage = Math.floor(seededRandom(i * 31) * 180000 + 5000);
  const basePrice = make === "BMW" ? 35000 : make === "Toyota" ? 22000 : 24000;
  const price = Math.max(3000, Math.floor(basePrice - mileage * 0.12 + seededRandom(i * 53) * 10000));
  return { mileage, price, make };
});

const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="rounded-lg border bg-card p-3 shadow-md text-sm">
      <p className="font-semibold">{d?.make}</p>
      <p className="text-muted-foreground">Mileage: {d?.mileage?.toLocaleString()} mi</p>
      <p className="text-emerald-600 font-medium">Price: ${d?.price?.toLocaleString()}</p>
    </div>
  );
};

interface PriceVsMileageProps {
  data?: DataPoint[];
}

export function PriceVsMileage({ data }: PriceVsMileageProps) {
  const chartData = data ?? fallbackData;
  const [activeMake, setActiveMake] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const groups: Record<string, DataPoint[]> = {};
    for (const d of chartData) {
      const key = Object.keys(MAKE_COLORS).includes(d.make) ? d.make : "Other";
      (groups[key] ??= []).push(d);
    }
    return groups;
  }, [chartData]);

  const trendLine = useMemo(() => {
    const pts = activeMake ? (grouped[activeMake] ?? []) : chartData;
    const n = pts.length;
    if (n < 2) return null;
    const sumX = pts.reduce((s, p) => s + p.mileage, 0);
    const sumY = pts.reduce((s, p) => s + p.price, 0);
    const sumXY = pts.reduce((s, p) => s + p.mileage * p.price, 0);
    const sumX2 = pts.reduce((s, p) => s + p.mileage * p.mileage, 0);
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    return { slope, intercept };
  }, [chartData, grouped, activeMake]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price vs Mileage</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart margin={{ bottom: 15, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="mileage"
              type="number"
              tick={{ fontSize: 11 }}
              name="Mileage"
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              label={{ value: "Mileage", position: "insideBottom", offset: -5, fontSize: 12 }}
              domain={[0, 200000]}
            />
            <YAxis
              dataKey="price"
              type="number"
              tick={{ fontSize: 11 }}
              name="Price"
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              label={{ value: "Price ($)", angle: -90, position: "insideLeft", fontSize: 12 }}
            />
            <ZAxis range={[25, 25]} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              onClick={(e) => {
                const val = e.value as string;
                setActiveMake(activeMake === val ? null : val);
              }}
              wrapperStyle={{ cursor: "pointer" }}
            />
            {Object.entries(grouped).map(([make, pts]) => (
              <Scatter
                key={make}
                name={make}
                data={pts}
                fill={MAKE_COLORS[make] ?? "#6b7280"}
                fillOpacity={activeMake && activeMake !== make ? 0.15 : 0.7}
              />
            ))}
            {trendLine && (
              <ReferenceLine
                segment={[
                  { x: 5000, y: trendLine.intercept + trendLine.slope * 5000 },
                  { x: 180000, y: trendLine.intercept + trendLine.slope * 180000 },
                ]}
                stroke="#f97316"
                strokeWidth={2}
                strokeDasharray="6 3"
              />
            )}
          </ScatterChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
