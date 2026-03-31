import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { ArrowLeft, MapPin, User, Calendar, Gauge, DollarSign } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const SAMPLE_VEHICLE = {
  id: 1,
  make: "Toyota",
  model: "Camry",
  year: 2021,
  trim: "SE",
  body_type: "Sedan",
  engine: "2.5L 4-Cylinder",
  cylinders: 4,
  transmission: "Automatic",
  drivetrain: "FWD",
  mileage: 34200,
  condition: "Excellent",
  ext_color: "Silver",
  int_color: "Black",
  doors: 4,
  vin: "4T1G11AK5MU123456",
  title_type: "Clean",
  description:
    "Well-maintained one-owner vehicle. Regular service history. Features include backup camera, Apple CarPlay, lane departure warning, and adaptive cruise control. Non-smoker, no accidents.",
  price: 24995,
  seller: { name: "AutoNation Toyota", type: "dealer", phone: "(801) 555-0142" },
  location: { city: "Salt Lake City", state: "UT", zip_code: "84101" },
  images: [
    "https://placehold.co/800x500/1e293b/94a3b8?text=Toyota+Camry+Front",
    "https://placehold.co/800x500/1e293b/94a3b8?text=Interior",
    "https://placehold.co/800x500/1e293b/94a3b8?text=Side+View",
    "https://placehold.co/800x500/1e293b/94a3b8?text=Rear+View",
  ],
};

const PRICE_HISTORY = [
  { date: "Jan 15", price: 27500 },
  { date: "Feb 1", price: 26995 },
  { date: "Feb 20", price: 25995 },
  { date: "Mar 10", price: 24995 },
];

const SIMILAR = [
  { id: 2, make: "Toyota", model: "Camry", year: 2020, price: 22800, mileage: 48200 },
  { id: 3, make: "Toyota", model: "Camry", year: 2021, price: 26400, mileage: 28100 },
  { id: 4, make: "Honda", model: "Accord", year: 2021, price: 25200, mileage: 31500 },
  { id: 5, make: "Nissan", model: "Altima", year: 2021, price: 21900, mileage: 37800 },
];

function getValueRating(price: number, avgMarket: number) {
  const ratio = price / avgMarket;
  if (ratio < 0.9) return { label: "Great Deal", color: "bg-green-500", icon: "🔥" };
  if (ratio < 1.05) return { label: "Fair Price", color: "bg-blue-500", icon: "✅" };
  return { label: "Above Market", color: "bg-amber-500", icon: "⚠️" };
}

export default function VehicleDetail() {
  const { id } = useParams();
  const v = SAMPLE_VEHICLE;
  const rating = getValueRating(v.price, 26000);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Link to="/vehicles" className="inline-flex items-center gap-2 text-blue-500 hover:underline text-sm">
        <ArrowLeft className="h-4 w-4" /> Back to Vehicles
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {v.year} {v.make} {v.model} {v.trim}
          </h1>
          <p className="text-slate-500 mt-1">VIN: {v.vin}</p>
        </div>
        <div className="text-right">
          <p className="text-4xl font-bold text-blue-600">${v.price.toLocaleString()}</p>
          <Badge className={`${rating.color} text-white mt-2`}>
            {rating.icon} {rating.label}
          </Badge>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {v.images.map((url, i) => (
          <div key={i} className={`rounded-xl overflow-hidden ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
            <img src={url} alt={`${v.make} ${v.model} photo ${i + 1}`} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Specs */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Specifications</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {[
                ["Body Type", v.body_type],
                ["Engine", v.engine],
                ["Cylinders", v.cylinders],
                ["Transmission", v.transmission],
                ["Drivetrain", v.drivetrain],
                ["Mileage", `${v.mileage.toLocaleString()} mi`],
                ["Condition", v.condition],
                ["Ext. Color", v.ext_color],
                ["Int. Color", v.int_color],
                ["Doors", v.doors],
                ["Title", v.title_type],
              ].map(([label, val]) => (
                <div key={String(label)}>
                  <p className="text-slate-400 text-xs uppercase">{label}</p>
                  <p className="font-medium">{val}</p>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <p className="text-slate-400 text-xs uppercase mb-2">Description</p>
              <p className="text-slate-700 leading-relaxed">{v.description}</p>
            </div>
          </CardContent>
        </Card>

        {/* Seller */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Seller Information</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" />
                <span>{v.seller.name}</span>
                <Badge variant="secondary">{v.seller.type}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>{v.location.city}, {v.location.state} {v.location.zip_code}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Quick Stats</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <DollarSign className="h-4 w-4" /> Market Avg
                </span>
                <span className="font-semibold">$26,000</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Gauge className="h-4 w-4" /> Avg Mileage
                </span>
                <span className="font-semibold">42,500 mi</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Calendar className="h-4 w-4" /> Days Listed
                </span>
                <span className="font-semibold">14</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Price History */}
      <Card>
        <CardHeader><CardTitle>Price History</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={PRICE_HISTORY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" tick={{ fill: "#94a3b8" }} />
              <YAxis tick={{ fill: "#94a3b8" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px", color: "#f1f5f9" }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, "Price"]}
              />
              <Line type="stepAfter" dataKey="price" stroke="#ef4444" strokeWidth={2} dot={{ r: 5, fill: "#ef4444" }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Similar Vehicles */}
      <Card>
        <CardHeader><CardTitle>Similar Vehicles</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SIMILAR.map((s) => (
              <Link
                key={s.id}
                to={`/vehicles/${s.id}`}
                className="block border rounded-xl p-4 hover:border-blue-500 transition-colors"
              >
                <div className="bg-slate-100 rounded-lg h-28 flex items-center justify-center text-slate-400 text-sm mb-3">
                  Photo
                </div>
                <p className="font-semibold">{s.year} {s.make} {s.model}</p>
                <p className="text-blue-600 font-bold">${s.price.toLocaleString()}</p>
                <p className="text-xs text-slate-500">{s.mileage.toLocaleString()} mi</p>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
