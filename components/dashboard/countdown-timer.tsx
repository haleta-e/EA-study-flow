"use client"

import { useEffect, useState } from "react"
import { Clock, Zap } from "lucide-react"
import { useStudy } from "@/lib/study-context"

function getTimeRemaining(targetDate: Date) {
  const now = new Date()
  const diff = targetDate.getTime() - now.getTime()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export function CountdownTimer() {
  const { data } = useStudy()
  const [mounted, setMounted] = useState(false)
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })

  // Find the nearest exam
  const upcoming = [...data.subjects]
    .filter((s) => new Date(s.examDate) > new Date())
    .sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime())

  const nearest = upcoming[0]
  const examDateStr = nearest?.examDate

  useEffect(() => {
    setMounted(true)
    const target = examDateStr ? new Date(examDateStr) : new Date(Date.now() + 12 * 86400000)
    setTime(getTimeRemaining(target))
    const interval = setInterval(() => {
      setTime(getTimeRemaining(target))
    }, 1000)
    return () => clearInterval(interval)
  }, [examDateStr])

  const timeBlocks = [
    { label: "Days", value: time.days },
    { label: "Hours", value: time.hours },
    { label: "Minutes", value: time.minutes },
    { label: "Seconds", value: time.seconds },
  ]

  return (
    <div className="animate-fade-in relative overflow-hidden rounded-2xl bg-gradient-to-br from-[oklch(0.45_0.2_280)] to-[oklch(0.45_0.18_240)] p-6 text-[oklch(0.95_0.01_270)] shadow-lg lg:p-8">
      <div className="animate-pulse-soft absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/5" />
      <div className="animate-pulse-soft absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/5" style={{ animationDelay: "1.5s" }} />

      <div className="relative">
        <div className="flex items-center gap-2 text-[oklch(0.85_0.05_270)]">
          <Clock className="h-4 w-4" />
          <span className="text-xs font-medium uppercase tracking-wider">Next Exam</span>
        </div>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white lg:text-3xl">
          {nearest ? nearest.name : "No upcoming exams"}
        </h2>

        <div className="mt-6 flex gap-3 lg:gap-4">
          {timeBlocks.map((block) => (
            <div
              key={block.label}
              className="animate-countdown-pulse flex flex-col items-center rounded-xl bg-white/10 px-3 py-3 backdrop-blur-sm lg:px-5 lg:py-4"
            >
              <span className="text-2xl font-bold tabular-nums text-white lg:text-4xl">
                {mounted ? String(block.value).padStart(2, "0") : "--"}
              </span>
              <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-white/60 lg:text-xs">
                {block.label}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-2 text-white/70">
          <Zap className="h-3.5 w-3.5" />
          <p className="text-xs lg:text-sm">
            Stay focused. Every study session brings you closer to success.
          </p>
        </div>
      </div>
    </div>
  )
}
