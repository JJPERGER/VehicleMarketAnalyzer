import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

export default function MapView() {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Dynamic import to avoid SSR issues
    import("leaflet").then((L) => {
      const map = L.map(mapRef.current!, {
        center: [39.8283, -98.5795], // Center of USA
        zoom: 5,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      // Utah area marker as default
      L.marker([40.7608, -111.891]).addTo(map).bindPopup("Salt Lake City, UT");

      return () => {
        map.remove();
      };
    });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Geographic Distribution</h1>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle Listings Map</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            ref={mapRef}
            className="h-[600px] w-full rounded-lg border"
            style={{ zIndex: 0 }}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Listing Density</p>
            <p className="text-2xl font-bold">Heatmap Mode</p>
            <p className="text-xs text-slate-400 mt-1">
              Toggle to view listing concentration areas
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Cluster Markers</p>
            <p className="text-2xl font-bold">Auto Grouping</p>
            <p className="text-xs text-slate-400 mt-1">
              Nearby listings grouped at lower zoom levels
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-500">Geo Filter</p>
            <p className="text-2xl font-bold">Draw to Filter</p>
            <p className="text-xs text-slate-400 mt-1">
              Draw a region on the map to filter results
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
