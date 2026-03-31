import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Tooltip, ResponsiveContainer } from "recharts";

const MAKES = ["Toyota", "Honda", "Ford", "Chevy", "Nissan", "BMW", "Hyundai", "Kia"];
const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024];

function generateData() {
  return MAKES.map((make) => ({
    make,
    years: YEARS.map((year) => ({
      year,
      avgPrice: Math.round(15000 + Math.random() * 35000 + (year - 2018) * 2000),
    })),
  }));
}

const DATA = generateData();

function getColor(price: number): string {
  const min = 15000;
  const max = 55000;
  const ratio = Math.min(1, Math.max(0, (price - min) / (max - min)));
  const r = Math.round(34 + ratio * (220 - 34));
  const g = Math.round(197 - ratio * (197 - 38));
  const b = Math.round(94 - ratio * (94 - 38));
  return `rgb(${r},${g},${b})`;
}

export function PriceHeatmap() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Price Heatmap: Make x Year</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left p-2 text-slate-400">Make</th>
                {YEARS.map((y) => (
                  <th key={y} className="p-2 text-center text-slate-400">{y}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DATA.map((row) => (
                <tr key={row.make}>
                  <td className="p-2 font-medium text-slate-300">{row.make}</td>
                  {row.years.map((cell) => (
                    <td
                      key={cell.year}
                      className="p-2 text-center text-xs font-semibold rounded cursor-pointer transition-transform hover:scale-110"
                      style={{ backgroundColor: getColor(cell.avgPrice), color: "#fff" }}
                      title={`${row.make} ${cell.year}: $${cell.avgPrice.toLocaleString()}`}
                    >
                      ${(cell.avgPrice / 1000).toFixed(0)}k
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-center gap-2 mt-4 text-xs text-slate-400">
            <span>Low</span>
            <div className="flex">
              {[15000, 25000, 35000, 45000, 55000].map((p) => (
                <div
                  key={p}
                  className="w-8 h-4"
                  style={{ backgroundColor: getColor(p) }}
                />
              ))}
            </div>
            <span>High</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
