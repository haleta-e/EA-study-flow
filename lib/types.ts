export interface Subcourse {
  id: string
  subjectId: string
  name: string
  targetHours: number
  completedHours: number
  laggedHours: number
  color: string
}

export interface Subject {
  id: string
  name: string
  color: string
  examDate: string
  description: string
  subcourses: Subcourse[]
}

export type SessionStatus = "planned" | "completed" | "missed" | "partial"

export interface StudySession {
  id: string
  subjectId: string
  subcourseId: string
  day: number // 0-6 (Mon-Sun)
  startSlot: number // index into time slots
  duration: number // number of slots (hours)
  status: SessionStatus
  /**
   * Mark this session as a "lag" or catch‑up entry. The UI highlights
   * lag sessions so they stand out from regular planned work. Optional
   * because most sessions are normal.
   */
  isLag?: boolean
}

export interface PomodoroState {
  mode: "focus" | "break" | "longBreak"
  timeRemaining: number // seconds
  isRunning: boolean
  sessionsCompleted: number
  selectedSubjectId: string | null
}

export interface GamificationData {
  xp: number
  streak: number
  longestStreak: number
  totalSessions: number
  totalHoursStudied: number
  badges: Badge[]
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  earned: boolean
  progress: number // 0-100
  target: number
  current: number
}

export interface WeeklyStudyData {
  day: string
  hours: number
}

export type AccentColor = "indigo" | "emerald" | "rose"

export interface StudyData {
  subjects: Subject[]
  sessions: StudySession[]
  pomodoro: PomodoroState
  gamification: GamificationData
  weeklyStudyData: WeeklyStudyData[]
  accentColor: AccentColor
}

// Computed helpers
export function getSubjectProgress(subject: Subject): number {
  const totalTarget = subject.subcourses.reduce((s, sc) => s + sc.targetHours, 0)
  const totalCompleted = subject.subcourses.reduce((s, sc) => s + sc.completedHours, 0)
  if (totalTarget === 0) return 0
  return Math.min(100, Math.round((totalCompleted / totalTarget) * 100))
}

export function getSubjectTotalHours(subject: Subject): number {
  return Math.round(subject.subcourses.reduce((s, sc) => s + sc.completedHours, 0) * 10) / 10
}

export function getSubjectTargetHours(subject: Subject): number {
  return subject.subcourses.reduce((s, sc) => s + sc.targetHours, 0)
}

export function getSubjectLag(subject: Subject): number {
  return Math.round(subject.subcourses.reduce((s, sc) => s + sc.laggedHours, 0) * 10) / 10
}
