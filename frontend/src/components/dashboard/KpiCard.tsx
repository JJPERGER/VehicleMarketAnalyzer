import { Card, CardContent } from "@/components/ui/card";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  sparklineData?: number[];
  color?: string;
  index?: number;
}

export function KpiCard({
  title,
  value,
  change,
  icon: Icon,
  sparklineData,
  color = "#3b82f6",
  index = 0,
}: KpiCardProps) {
  const sparkline = sparklineData?.map((v, i) => ({ value: v, index: i })) ?? [
    { value: 20, index: 0 },
    { value: 35, index: 1 },
    { value: 25, index: 2 },
    { value: 45, index: 3 },
    { value: 40, index: 4 },
    { value: 55, index: 5 },
    { value: 50, index: 6 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${color}15` }}
                >
                  <Icon className="h-4 w-4" style={{ color }} />
                </div>
                <p className="text-sm font-medium text-muted-foreground">
                  {title}
                </p>
              </div>
              <p className="text-2xl font-bold">{value}</p>
              {change !== undefined && (
                <p
                  className={`text-xs mt-1 font-medium ${
                    change >= 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {change >= 0 ? "+" : ""}
                  {change.toFixed(1)}% from last period
                </p>
              )}
            </div>
            <div className="w-20 h-12">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkline}>
                  <defs>
                    <linearGradient
                      id={`spark-${title}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={color}
                    strokeWidth={2}
                    fill={`url(#spark-${title})`}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
