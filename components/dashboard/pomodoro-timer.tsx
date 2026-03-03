"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Play, Pause, RotateCcw, Coffee, Brain, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useStudy } from "@/lib/study-context"

const MODES = {
  focus: { label: "Focus", duration: 25 * 60, icon: Brain },
  break: { label: "Break", duration: 5 * 60, icon: Coffee },
  longBreak: { label: "Long Break", duration: 15 * 60, icon: Zap },
} as const

type Mode = keyof typeof MODES

export function PomodoroTimer() {
  const { data, completePomodoro } = useStudy()
  const [mode, setMode] = useState<Mode>("focus")
  const [timeRemaining, setTimeRemaining] = useState(MODES.focus.duration)
  const [isRunning, setIsRunning] = useState(false)
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const totalTime = MODES[mode].duration
  const progress = ((totalTime - timeRemaining) / totalTime) * 100
  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60

  // SVG circle dimensions
  const size = 240
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference

  const switchMode = useCallback((newMode: Mode) => {
    setMode(newMode)
    setTimeRemaining(MODES[newMode].duration)
    setIsRunning(false)
  }, [])

  const handleComplete = useCallback(() => {
    setIsRunning(false)
    if (mode === "focus") {
      const newCount = sessionsCompleted + 1
      setSessionsCompleted(newCount)
      completePomodoro(selectedSubjectId)

      // Switch to break/longBreak
      if (newCount % 4 === 0) {
        switchMode("longBreak")
      } else {
        switchMode("break")
      }
    } else {
      switchMode("focus")
    }
  }, [mode, sessionsCompleted, selectedSubjectId, completePomodoro, switchMode])

  useEffect(() => {
    if (!isRunning) return
    if (timeRemaining <= 0) {
      handleComplete()
      return
    }
    const interval = setInterval(() => {
      setTimeRemaining((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [isRunning, timeRemaining, handleComplete])

  const toggleTimer = () => setIsRunning((prev) => !prev)

  const resetTimer = () => {
    setIsRunning(false)
    setTimeRemaining(MODES[mode].duration)
  }

  const ModeIcon = MODES[mode].icon

  return (
    <div className="animate-fade-in rounded-2xl border border-border/50 bg-card p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ModeIcon className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Pomodoro Timer</h2>
        </div>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {sessionsCompleted} sessions
        </span>
      </div>

      {/* Mode switcher */}
      <div className="mb-6 flex gap-1 rounded-xl bg-secondary/50 p-1">
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
              mode === m
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {MODES[m].label}
          </button>
        ))}
      </div>

      {/* Circular Timer */}
      <div className="flex flex-col items-center">
        <div className="relative">
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              className="stroke-secondary"
              strokeLinecap="round"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              className="stroke-primary"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 0.5s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold tabular-nums text-foreground">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <span className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {MODES[mode].label}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-6 flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-full"
            onClick={resetTimer}
            aria-label="Reset timer"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90"
            onClick={toggleTimer}
            aria-label={isRunning ? "Pause timer" : "Start timer"}
          >
            {isRunning ? <Pause className="h-6 w-6" /> : <Play className="ml-0.5 h-6 w-6" />}
          </Button>
          <div className="h-10 w-10" /> {/* Spacer for symmetry */}
        </div>

        {/* Subject selector */}
        <div className="mt-5 w-full max-w-[200px]">
          <Select
            value={selectedSubjectId ?? "none"}
            onValueChange={(v) => setSelectedSubjectId(v === "none" ? null : v)}
          >
            <SelectTrigger className="h-9 rounded-lg bg-secondary/50 text-xs">
              <SelectValue placeholder="Link to subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No subject</SelectItem>
              {data.subjects.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Session dots */}
        <div className="mt-4 flex items-center gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                i < sessionsCompleted % 4
                  ? "bg-primary"
                  : "bg-secondary"
              }`}
            />
          ))}
          <span className="ml-1 text-[10px] text-muted-foreground">until long break</span>
        </div>
      </div>

      <audio ref={audioRef} preload="none">
        <source src="/notification.mp3" type="audio/mpeg" />
      </audio>
    </div>
  )
}
