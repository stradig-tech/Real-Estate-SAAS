"use client";

import React from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const DATA = [
  { month: "Jan", views: 420, leads: 18 },
  { month: "Feb", views: 540, leads: 24 },
  { month: "Mar", views: 710, leads: 32 },
  { month: "Apr", views: 680, leads: 29 },
  { month: "May", views: 920, leads: 44 },
  { month: "Jun", views: 1080, leads: 51 },
  { month: "Jul", views: 1240, leads: 58 },
  { month: "Aug", views: 1190, leads: 52 },
  { month: "Sep", views: 1380, leads: 64 },
  { month: "Oct", views: 1450, leads: 71 },
  { month: "Nov", views: 1620, leads: 79 },
  { month: "Dec", views: 1840, leads: 92 },
];

export function AnalyticsChartClient() {
  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={DATA} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="hlViewsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1563df" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#1563df" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} />
          <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="views"
            name="Listing Views"
            stroke="#1563df"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#hlViewsGrad)"
          />
          <Area
            type="monotone"
            dataKey="leads"
            name="Buyer Inquiries"
            stroke="#10b981"
            strokeWidth={2}
            fill="none"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
