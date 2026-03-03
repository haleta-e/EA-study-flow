"use client"

import { useEffect, useState } from "react"
import { Clock, AlertTriangle, BookOpen } from "lucide-react"
import { useStudy } from "@/lib/study-context"
import { getSubjectColor } from "@/lib/subject-colors"

function getDaysRemaining(dateStr: string): number {
  const now = new Date()
  const exam = new Date(dateStr)
  const diff = exam.getTime() - now.getTime()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

function getUrgencyColor(days: number): { bg: string; text: string; label: string } {
  if (days <= 7) return { bg: "bg-red-500/10", text: "text-red-400", label: "Urgent" }
  if (days <= 14) return { bg: "bg-amber-500/10", text: "text-amber-400", label: "Soon" }
  return { bg: "bg-emerald-500/10", text: "text-emerald-400", label: "On Track" }
}

export function ExamCountdownList() {
  const { data } = useStudy()
  const [mounted, setMounted] = useState(false)
  const [, setTick] = useState(0)

  // Only compute time-based values on the client
  useEffect(() => {
    setMounted(true)
    const interval = setInterval(() => setTick((t) => t + 1), 60_000)
    return () => clearInterval(interval)
  }, [])

  const sortedSubjects = [...data.subjects]
    .map((s) => ({ ...s, daysRemaining: mounted ? getDaysRemaining(s.examDate) : 0 }))
    .sort((a, b) => a.daysRemaining - b.daysRemaining)

  return (
    <div className="animate-fade-in rounded-2xl border border-border/50 bg-card p-4 shadow-sm lg:p-6">
      <div className="mb-5 flex items-center gap-2">
        <Clock className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Exam Countdown</h2>
      </div>

      <div className="flex flex-col gap-3">
        {sortedSubjects.map((subject) => {
          const urgency = getUrgencyColor(subject.daysRemaining)
          const colors = getSubjectColor(subject.color)
          const hoursRemaining = subject.targetHours - subject.totalHours
          const dailyHours =
            subject.daysRemaining > 0
              ? Math.round((hoursRemaining / subject.daysRemaining) * 10) / 10
              : 0

          return (
            <div
              key={subject.id}
              className="group flex items-center gap-4 rounded-xl border border-border/30 bg-secondary/20 p-4 transition-all hover:bg-secondary/40"
            >
              {/* Color indicator */}
              <div className={`h-10 w-1 rounded-full bg-gradient-to-b ${colors.gradient}`} />

              {/* Subject info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {subject.name}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${urgency.bg} ${urgency.text}`}
                  >
                    {urgency.label}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>
                    {new Date(subject.examDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  {mounted && hoursRemaining > 0 && subject.daysRemaining > 0 && (
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3 w-3" />
                      Study {dailyHours}h/day to finish
                    </span>
                  )}
                </div>
              </div>

              {/* Days counter */}
              <div className="flex flex-col items-center">
                <span
                  className={`text-2xl font-bold tabular-nums ${
                    !mounted
                      ? "text-muted-foreground"
                      : subject.daysRemaining <= 7
                        ? "text-red-400"
                        : subject.daysRemaining <= 14
                          ? "text-amber-400"
                          : "text-foreground"
                  }`}
                >
                  {mounted ? subject.daysRemaining : "--"}
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  days
                </span>
              </div>
            </div>
          )
        })}

        {sortedSubjects.length === 0 && (
          <div className="flex flex-col items-center py-8 text-center text-muted-foreground">
            <AlertTriangle className="mb-2 h-8 w-8 opacity-50" />
            <p className="text-sm">No exams scheduled.</p>
            <p className="text-xs">Add subjects with exam dates to see the countdown.</p>
          </div>
        )}
      </div>
    </div>
  )
}
