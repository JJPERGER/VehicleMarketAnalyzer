import { useState } from "react";
import { PriceDistribution } from "../components/charts/PriceDistribution";
import { TopMakes } from "../components/charts/TopMakes";
import { PriceVsMileage } from "../components/charts/PriceVsMileage";
import { YearDistribution } from "../components/charts/YearDistribution";
import { TransmissionDonut } from "../components/charts/TransmissionDonut";
import { PriceTrend } from "../components/charts/PriceTrend";
import { TopColors } from "../components/charts/TopColors";
import { DrivetrainRadar } from "../components/charts/DrivetrainRadar";
import { PriceHeatmap } from "../components/charts/PriceHeatmap";
import { MileageHistogram } from "../components/charts/MileageHistogram";
import { DailyListings } from "../components/charts/DailyListings";
import { ConditionStacked } from "../components/charts/ConditionStacked";
import { PriceByMake } from "../components/charts/PriceByMake";
import { PriceVsYear } from "../components/charts/PriceVsYear";
import { GeoDistribution } from "../components/charts/GeoDistribution";
import { WordCloud } from "../components/charts/WordCloud";

const TABS = [
  { id: "price", label: "Price Analysis" },
  { id: "market", label: "Market Overview" },
  { id: "geo", label: "Geographic" },
  { id: "details", label: "Vehicle Details" },
  { id: "all", label: "All Charts" },
];

export function Analytics() {
  const [activeTab, setActiveTab] = useState("all");

  const showSection = (section: string) =>
    activeTab === "all" || activeTab === section;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-slate-500 mt-1">
            15 interactive charts across market data
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 flex-wrap border-b pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Price Analysis Section */}
      {showSection("price") && (
        <section className="space-y-6">
          {activeTab !== "all" && (
            <h2 className="text-xl font-semibold text-slate-700 border-b pb-2">
              Price Analysis
            </h2>
          )}
          <div className="grid gap-6 lg:grid-cols-2">
            <PriceDistribution />
            <PriceByMake />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <PriceTrend />
            <PriceVsYear />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <PriceVsMileage />
            <PriceHeatmap />
          </div>
        </section>
      )}

      {/* Market Overview Section */}
      {showSection("market") && (
        <section className="space-y-6">
          {activeTab !== "all" && (
            <h2 className="text-xl font-semibold text-slate-700 border-b pb-2">
              Market Overview
            </h2>
          )}
          <div className="grid gap-6 lg:grid-cols-2">
            <TopMakes />
            <YearDistribution />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <DailyListings />
            <TransmissionDonut />
          </div>
        </section>
      )}

      {/* Geographic Section */}
      {showSection("geo") && (
        <section className="space-y-6">
          {activeTab !== "all" && (
            <h2 className="text-xl font-semibold text-slate-700 border-b pb-2">
              Geographic Distribution
            </h2>
          )}
          <GeoDistribution />
        </section>
      )}

      {/* Vehicle Details Section */}
      {showSection("details") && (
        <section className="space-y-6">
          {activeTab !== "all" && (
            <h2 className="text-xl font-semibold text-slate-700 border-b pb-2">
              Vehicle Details
            </h2>
          )}
          <div className="grid gap-6 lg:grid-cols-2">
            <TopColors />
            <DrivetrainRadar />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <ConditionStacked />
            <MileageHistogram />
          </div>
          <WordCloud />
        </section>
      )}
    </div>
  );
}
