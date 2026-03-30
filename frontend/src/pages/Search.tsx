import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";

interface Filter {
  key: string;
  value: string;
  label: string;
}

export default function Search() {
  const [query, setQuery] = useState("");
  const [vinSearch, setVinSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState<Filter[]>([]);
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [yearMin, setYearMin] = useState("");
  const [yearMax, setYearMax] = useState("");
  const [mileageMax, setMileageMax] = useState("");

  const addFilter = (key: string, value: string, label: string) => {
    if (value && !activeFilters.find((f) => f.key === key && f.value === value)) {
      setActiveFilters((prev) => [...prev, { key, value, label }]);
    }
  };

  const removeFilter = (index: number) => {
    setActiveFilters((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => setActiveFilters([]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Advanced Search</h1>

      {/* Global Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Input
              placeholder="Search vehicles (make, model, description...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1"
            />
            <Button>Search</Button>
          </div>
        </CardContent>
      </Card>

      {/* VIN Search */}
      <Card>
        <CardHeader>
          <CardTitle>VIN Lookup</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              placeholder="Enter VIN (e.g., 1HGBH41JXMN109186)"
              value={vinSearch}
              onChange={(e) => setVinSearch(e.target.value)}
              maxLength={17}
              className="flex-1 font-mono"
            />
            <Button variant="outline">Lookup</Button>
          </div>
        </CardContent>
      </Card>

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-slate-500">Active filters:</span>
          {activeFilters.map((filter, i) => (
            <Badge
              key={i}
              variant="secondary"
              className="cursor-pointer hover:bg-red-100"
              onClick={() => removeFilter(i)}
            >
              {filter.label}: {filter.value} &times;
            </Badge>
          ))}
          <Button variant="ghost" size="sm" onClick={clearAll}>
            Clear all
          </Button>
        </div>
      )}

      {/* Filter Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Price Range</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              type="number"
              placeholder="Min"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Max"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                addFilter("price", `${priceMin}-${priceMax}`, "Price")
              }
            >
              Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Year Range</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              type="number"
              placeholder="From"
              value={yearMin}
              onChange={(e) => setYearMin(e.target.value)}
            />
            <Input
              type="number"
              placeholder="To"
              value={yearMax}
              onChange={(e) => setYearMax(e.target.value)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                addFilter("year", `${yearMin}-${yearMax}`, "Year")
              }
            >
              Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Max Mileage</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              type="number"
              placeholder="Maximum miles"
              value={mileageMax}
              onChange={(e) => setMileageMax(e.target.value)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                addFilter("mileage", `<${mileageMax}`, "Mileage")
              }
            >
              Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transmission</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            {["Automatic", "Manual", "CVT"].map((t) => (
              <Button
                key={t}
                variant="outline"
                size="sm"
                onClick={() => addFilter("transmission", t, "Trans")}
              >
                {t}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Drivetrain</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            {["FWD", "RWD", "AWD", "4WD"].map((d) => (
              <Button
                key={d}
                variant="outline"
                size="sm"
                onClick={() => addFilter("drivetrain", d, "Drive")}
              >
                {d}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Condition</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2 flex-wrap">
            {["Excellent", "Good", "Fair", "Poor"].map((c) => (
              <Button
                key={c}
                variant="outline"
                size="sm"
                onClick={() => addFilter("condition", c, "Cond")}
              >
                {c}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Results Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Results</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500 text-center py-12">
            Apply filters and click Search to find vehicles.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
