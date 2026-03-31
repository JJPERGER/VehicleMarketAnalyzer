import { Routes, Route, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  Table2,
  Map,
  Bot,
  Search,
  GitCompare,
} from "lucide-react";
import { Dashboard } from "./pages/Dashboard";
import { Analytics } from "./pages/Analytics";
import { Vehicles } from "./pages/Vehicles";
import MapView from "./pages/MapView";
import ScraperPanel from "./pages/ScraperPanel";
import SearchPage from "./pages/Search";
import VehicleDetail from "./pages/VehicleDetail";
import Compare from "./pages/Compare";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/vehicles", icon: Table2, label: "Vehicles" },
  { to: "/map", icon: Map, label: "Map" },
  { to: "/scraper", icon: Bot, label: "Scraper" },
  { to: "/search", icon: Search, label: "Search" },
  { to: "/compare", icon: GitCompare, label: "Compare" },
];

export default function App() {
  return (
    <div className="flex h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-slate-900 text-white">
        <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-700">
          <BarChart3 className="h-6 w-6 text-blue-400" />
          <span className="text-lg font-bold tracking-tight">
            VehicleMarket
          </span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-6 py-4 border-t border-slate-700 text-xs text-slate-400">
          Vehicle Market Analyzer v1.0
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top bar (mobile) */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b">
          <span className="font-bold text-lg">VehicleMarket</span>
        </header>

        <div className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/scraper" element={<ScraperPanel />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/vehicles/:id" element={<VehicleDetail />} />
            <Route path="/compare" element={<Compare />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
