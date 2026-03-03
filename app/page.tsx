"use client"

import { StudyProvider } from "@/lib/study-context"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { CountdownTimer } from "@/components/dashboard/countdown-timer"
import { WeeklySchedule } from "@/components/dashboard/weekly-schedule"
import { SubjectManager } from "@/components/dashboard/subject-manager"
import { ProgressSummary } from "@/components/dashboard/progress-summary"
import { PomodoroTimer } from "@/components/dashboard/pomodoro-timer"
import { ExamCountdownList } from "@/components/dashboard/exam-countdown-list"
import { AnalyticsDashboard } from "@/components/dashboard/analytics-dashboard"
import { GamificationPanel } from "@/components/dashboard/gamification-panel"
import type { TabId } from "@/components/dashboard/sidebar"

function DashboardContent({ activeTab }: { activeTab: TabId }) {
  switch (activeTab) {
    case "dashboard":
      return (
        <div className="flex flex-col gap-6">
          <CountdownTimer />
          <ProgressSummary />
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <WeeklySchedule />
            <div className="flex flex-col gap-6">
              <PomodoroTimer />
              <GamificationPanel />
            </div>
          </div>
        </div>
      )
    case "planner":
      return <WeeklySchedule />
    case "subjects":
      return <SubjectManager />
    case "timer":
      return (
        <div className="mx-auto max-w-md">
          <PomodoroTimer />
        </div>
      )
    case "exams":
      return <ExamCountdownList />
    case "analytics":
      return <AnalyticsDashboard />
    case "achievements":
      return <GamificationPanel />
    default:
      return null
  }
}

export default function Home() {
  return (
    <StudyProvider>
      <DashboardShell>
        {(activeTab) => <DashboardContent activeTab={activeTab} />}
      </DashboardShell>
    </StudyProvider>
  )
}
