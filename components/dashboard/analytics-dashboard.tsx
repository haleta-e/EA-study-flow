"use client"

import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts"
import { BarChart3, TrendingUp, Clock, Flame, Target } from "lucide-react"
import { useStudy } from "@/lib/study-context"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const PIE_COLORS = ["#6366f1", "#10b981", "#8b5cf6", "#ec4899", "#f59e0b", "#06b6d4", "#ef4444"]

export function AnalyticsDashboard() {
  const { data } = useStudy()

  // Compute chart data
  const barData = data.subjects.map((s) => ({
    name: s.name.length > 12 ? s.name.slice(0, 12) + "..." : s.name,
    hours: s.totalHours,
  }))

  const lineData = data.weeklyStudyData

  const pieData = data.subjects.map((s) => ({
    name: s.name,
    value: s.totalHours,
  }))

  const totalHoursThisWeek = data.weeklyStudyData.reduce((sum, d) => sum + d.hours, 0)
  const mostStudied = [...data.subjects].sort((a, b) => b.totalHours - a.totalHours)[0]
  const completionPct = data.subjects.length > 0
    ? Math.round(data.subjects.reduce((sum, s) => sum + s.progress, 0) / data.subjects.length)
    : 0

  return (
    <div className="animate-fade-in">
      <div className="mb-5 flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Analytics</h2>
      </div>

      {/* Stats cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Clock className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">This Week</p>
            <p className="text-lg font-bold text-foreground">{totalHoursThisWeek}h</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Most Studied</p>
            <p className="text-sm font-bold text-foreground truncate">{mostStudied?.name ?? "N/A"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
            <Flame className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Study Streak</p>
            <p className="text-lg font-bold text-foreground">{data.gamification.streak} days</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
            <Target className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Completion</p>
            <p className="text-lg font-bold text-foreground">{completionPct}%</p>
          </div>
        </div>
      </div>

      {/* Charts grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Bar chart - Hours per subject */}
        <div className="rounded-2xl border border-border/50 bg-card p-4 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Hours by Subject</h3>
          <ChartContainer
            config={{
              hours: { label: "Hours", color: "#6366f1" },
            }}
            className="h-[220px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Line chart - Weekly trend */}
        <div className="rounded-2xl border border-border/50 bg-card p-4 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Weekly Study Trend</h3>
          <ChartContainer
            config={{
              hours: { label: "Hours", color: "#10b981" },
            }}
            className="h-[220px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="hours"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Pie chart - Time distribution */}
        <div className="rounded-2xl border border-border/50 bg-card p-4 shadow-sm lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Time Distribution</h3>
          <div className="flex flex-col items-center gap-4 lg:flex-row lg:justify-center">
            <ChartContainer
              config={Object.fromEntries(
                pieData.map((d, i) => [d.name, { label: d.name, color: PIE_COLORS[i % PIE_COLORS.length] }])
              )}
              className="h-[200px] w-full max-w-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {pieData.map((_, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-3 lg:flex-col">
              {pieData.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2 text-xs">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="font-semibold text-foreground">{item.value}h</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
