import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface DataPoint {
  mileage: number;
  price: number;
  make?: string;
}

const fallbackData: DataPoint[] = Array.from({ length: 100 }, () => ({
  mileage: Math.floor(Math.random() * 200000),
  price: Math.floor(5000 + Math.random() * 50000),
  make: ["Toyota", "Ford", "Honda", "Chevrolet", "BMW"][
    Math.floor(Math.random() * 5)
  ],
}));

interface PriceVsMileageProps {
  data?: DataPoint[];
}

export function PriceVsMileage({ data }: PriceVsMileageProps) {
  const chartData = data ?? fallbackData;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price vs Mileage</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart margin={{ bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="mileage"
              type="number"
              tick={{ fontSize: 12 }}
              name="Mileage"
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              label={{
                value: "Mileage",
                position: "insideBottom",
                offset: -5,
                fontSize: 12,
              }}
            />
            <YAxis
              dataKey="price"
              type="number"
              tick={{ fontSize: 12 }}
              name="Price"
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              label={{
                value: "Price ($)",
                angle: -90,
                position: "insideLeft",
                fontSize: 12,
              }}
            />
            <ZAxis range={[30, 30]} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
                color: "hsl(var(--foreground))",
              }}
              formatter={(value: number, name: string) => [
                name === "Mileage"
                  ? `${value.toLocaleString()} mi`
                  : `$${value.toLocaleString()}`,
                name,
              ]}
            />
            <Scatter
              data={chartData}
              fill="hsl(var(--primary))"
              fillOpacity={0.6}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
