import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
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

interface CompareVehicle {
  id: number;
  year: number;
  make: string;
  model: string;
  trim: string;
  price: number;
  mileage: number;
  engine: string;
  transmission: string;
  drivetrain: string;
  condition: string;
  ext_color: string;
  mpg_city: number;
  mpg_highway: number;
}

const SAMPLE_VEHICLES: CompareVehicle[] = [
  {
    id: 1, year: 2021, make: "Toyota", model: "Camry", trim: "SE",
    price: 24995, mileage: 34200, engine: "2.5L 4-Cyl", transmission: "Automatic",
    drivetrain: "FWD", condition: "Excellent", ext_color: "Silver", mpg_city: 28, mpg_highway: 39,
  },
  {
    id: 2, year: 2021, make: "Honda", model: "Accord", trim: "Sport",
    price: 25200, mileage: 31500, engine: "1.5L Turbo 4-Cyl", transmission: "Automatic",
    drivetrain: "FWD", condition: "Good", ext_color: "Blue", mpg_city: 30, mpg_highway: 38,
  },
  {
    id: 3, year: 2022, make: "Nissan", model: "Altima", trim: "SV",
    price: 21900, mileage: 28400, engine: "2.5L 4-Cyl", transmission: "CVT",
    drivetrain: "FWD", condition: "Good", ext_color: "White", mpg_city: 28, mpg_highway: 39,
  },
];

const SPEC_ROWS: { label: string; key: keyof CompareVehicle; format?: (v: unknown) => string }[] = [
  { label: "Year", key: "year" },
  { label: "Trim", key: "trim" },
  { label: "Price", key: "price", format: (v) => `$${(v as number).toLocaleString()}` },
  { label: "Mileage", key: "mileage", format: (v) => `${(v as number).toLocaleString()} mi` },
  { label: "Engine", key: "engine" },
  { label: "Transmission", key: "transmission" },
  { label: "Drivetrain", key: "drivetrain" },
  { label: "Condition", key: "condition" },
  { label: "Exterior Color", key: "ext_color" },
  { label: "MPG City", key: "mpg_city" },
  { label: "MPG Highway", key: "mpg_highway" },
];

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

function getBestValue(vehicles: CompareVehicle[], key: keyof CompareVehicle, lower = true): number {
  const vals = vehicles.map((v) => Number(v[key]));
  return lower ? Math.min(...vals) : Math.max(...vals);
}

export default function Compare() {
  const [vehicles] = useState<CompareVehicle[]>(SAMPLE_VEHICLES);

  const priceData = vehicles.map((v) => ({
    name: `${v.make} ${v.model}`,
    price: v.price,
  }));

  const mileageData = vehicles.map((v) => ({
    name: `${v.make} ${v.model}`,
    mileage: v.mileage,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Compare Vehicles</h1>
        <Button variant="outline">Add Vehicle</Button>
      </div>

      {/* Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Side-by-Side Comparison</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 text-slate-400 w-40">Spec</th>
                {vehicles.map((v, i) => (
                  <th key={v.id} className="p-3 text-center">
                    <div className="font-bold text-base">
                      {v.make} {v.model}
                    </div>
                    <Badge
                      variant="secondary"
                      className="mt-1"
                      style={{ borderColor: COLORS[i], borderWidth: 2 }}
                    >
                      {v.year} {v.trim}
                    </Badge>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SPEC_ROWS.map((row) => {
                const bestPrice = row.key === "price" ? getBestValue(vehicles, "price", true) : null;
                const bestMileage = row.key === "mileage" ? getBestValue(vehicles, "mileage", true) : null;

                return (
                  <tr key={row.label} className="border-b hover:bg-slate-50">
                    <td className="p-3 text-slate-500 font-medium">{row.label}</td>
                    {vehicles.map((v) => {
                      const val = v[row.key];
                      const display = row.format ? row.format(val) : String(val);
                      const isBest =
                        (bestPrice !== null && Number(val) === bestPrice) ||
                        (bestMileage !== null && Number(val) === bestMileage);

                      return (
                        <td
                          key={v.id}
                          className={`p-3 text-center ${isBest ? "text-green-600 font-bold" : ""}`}
                        >
                          {display}
                          {isBest && <span className="ml-1 text-xs">★</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Price Comparison</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={priceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
                  formatter={(v: number) => [`$${v.toLocaleString()}`, "Price"]}
                />
                <Bar dataKey="price" radius={[4, 4, 0, 0]}>
                  {priceData.map((_, i) => (
                    <rect key={i} fill={COLORS[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Mileage Comparison</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={mileageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8" }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k mi`} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
                  formatter={(v: number) => [`${v.toLocaleString()} mi`, "Mileage"]}
                />
                <Bar dataKey="mileage" radius={[4, 4, 0, 0]}>
                  {mileageData.map((_, i) => (
                    <rect key={i} fill={COLORS[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
