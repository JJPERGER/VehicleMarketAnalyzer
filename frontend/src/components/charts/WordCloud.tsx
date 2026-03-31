import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

interface WordItem {
  text: string;
  value: number;
}

const SAMPLE_WORDS: WordItem[] = [
  { text: "Leather Seats", value: 85 },
  { text: "Backup Camera", value: 92 },
  { text: "Bluetooth", value: 88 },
  { text: "Navigation", value: 65 },
  { text: "Sunroof", value: 58 },
  { text: "Heated Seats", value: 72 },
  { text: "Apple CarPlay", value: 78 },
  { text: "Alloy Wheels", value: 70 },
  { text: "Keyless Entry", value: 80 },
  { text: "Cruise Control", value: 90 },
  { text: "AWD", value: 55 },
  { text: "Tow Package", value: 42 },
  { text: "Lane Assist", value: 48 },
  { text: "Remote Start", value: 62 },
  { text: "Third Row", value: 35 },
  { text: "Clean Title", value: 95 },
  { text: "One Owner", value: 68 },
  { text: "Low Miles", value: 52 },
  { text: "Android Auto", value: 74 },
  { text: "Adaptive Cruise", value: 44 },
  { text: "Panoramic Roof", value: 38 },
  { text: "Premium Audio", value: 50 },
  { text: "Blind Spot", value: 56 },
  { text: "LED Headlights", value: 60 },
  { text: "4WD", value: 47 },
  { text: "Turbo", value: 40 },
  { text: "V6", value: 45 },
  { text: "Hybrid", value: 32 },
  { text: "Parking Sensors", value: 54 },
  { text: "Power Liftgate", value: 36 },
];

const COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#06b6d4", "#ec4899", "#14b8a6", "#f97316", "#6366f1",
];

export function WordCloud() {
  const maxVal = Math.max(...SAMPLE_WORDS.map((w) => w.value));
  const minVal = Math.min(...SAMPLE_WORDS.map((w) => w.value));

  const shuffled = useMemo(
    () => [...SAMPLE_WORDS].sort(() => Math.random() - 0.5),
    []
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Popular Features & Keywords</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center justify-center gap-3 p-4 min-h-[300px]">
          {shuffled.map((word, i) => {
            const ratio = (word.value - minVal) / (maxVal - minVal);
            const fontSize = 12 + ratio * 28;
            const opacity = 0.5 + ratio * 0.5;
            const color = COLORS[i % COLORS.length];

            return (
              <span
                key={word.text}
                className="inline-block cursor-default transition-transform hover:scale-110"
                style={{
                  fontSize: `${fontSize}px`,
                  color,
                  opacity,
                  fontWeight: ratio > 0.6 ? 700 : 500,
                }}
                title={`${word.text}: ${word.value} mentions`}
              >
                {word.text}
              </span>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
