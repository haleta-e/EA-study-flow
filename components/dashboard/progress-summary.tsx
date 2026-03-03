"use client"

import { BarChart3, Clock, CheckCircle2, Target } from "lucide-react"
import { useStudy } from "@/lib/study-context"

function CircularProgress({
  percentage,
  color,
  trackColor,
  size = 80,
  strokeWidth = 6,
}: {
  percentage: number
  color: string
  trackColor: string
  size?: number
  strokeWidth?: number
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        stroke={trackColor}
        strokeLinecap="round"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        stroke={color}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 1.5s ease-out" }}
      />
    </svg>
  )
}

export function ProgressSummary() {
  const { data } = useStudy()

  const totalHours = data.subjects.reduce((sum, s) => sum + s.totalHours, 0)
  const targetHours = data.subjects.reduce((sum, s) => sum + s.targetHours, 0)
  const hoursPct = targetHours > 0 ? Math.round((totalHours / targetHours) * 100) : 0

  const completedSessions = data.sessions.filter((s) => s.completed).length
  const totalSessions = data.sessions.length
  const sessionsPct = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0

  const overallPct = data.subjects.length > 0
    ? Math.round(data.subjects.reduce((sum, s) => sum + s.progress, 0) / data.subjects.length)
    : 0

  const stats = [
    {
      label: "Study Hours",
      value: `${totalHours}h`,
      percentage: hoursPct,
      icon: Clock,
      color: "#3b82f6",
      trackColor: "rgba(59,130,246,0.15)",
    },
    {
      label: "Completed",
      value: `${completedSessions}/${totalSessions}`,
      percentage: sessionsPct,
      icon: CheckCircle2,
      color: "#10b981",
      trackColor: "rgba(16,185,129,0.15)",
    },
    {
      label: "Progress",
      value: `${overallPct}%`,
      percentage: overallPct,
      icon: Target,
      color: "#8b5cf6",
      trackColor: "rgba(139,92,246,0.15)",
    },
  ]

  return (
    <div className="animate-fade-in rounded-2xl border border-border/50 bg-card p-4 shadow-sm lg:p-6" style={{ animationDelay: "0.3s" }}>
      <div className="mb-5 flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Progress Summary</h2>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-3">
            <div className="relative">
              <CircularProgress
                percentage={stat.percentage}
                color={stat.color}
                trackColor={stat.trackColor}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <stat.icon className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-foreground">{stat.value}</p>
              <p className="text-[11px] text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
