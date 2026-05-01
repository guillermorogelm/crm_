"use client";

import {
  AreaChart,
  Area,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function TrendChart({
  data,
}: {
  data: { month: string; won: number; new: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} />
        <YAxis
          yAxisId="left"
          tick={{ fontSize: 11, fill: "#64748b" }}
          tickFormatter={(v) => (v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`)}
        />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#64748b" }} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={(v: any, name: any) =>
            name === "won"
              ? [`$${Number(v).toLocaleString()}`, "Closed-won"]
              : [v, "New deals"]
          }
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <defs>
          <linearGradient id="g-won" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          yAxisId="left"
          type="monotone"
          dataKey="won"
          stroke="#059669"
          strokeWidth={2}
          fill="url(#g-won)"
          name="Closed-won"
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="new"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ r: 3 }}
          name="New deals"
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
