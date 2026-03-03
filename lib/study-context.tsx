"use client"

import { createContext, useContext, useCallback, type ReactNode } from "react"
import { useLocalStorage } from "@/hooks/use-local-storage"
import type {
  Subject,
  Subcourse,
  StudySession,
  SessionStatus,
  GamificationData,
  WeeklyStudyData,
  AccentColor,
  StudyData,
} from "./types"

// ---- Initial mock data ----

const initialSubjects: Subject[] = [
  {
    id: "physics",
    name: "Physics",
    color: "blue",
    examDate: "2026-03-20",
    description: "Mechanics, Thermodynamics, and Wave Optics",
    subcourses: [
      { id: "phys-mech", subjectId: "physics", name: "Mechanics", targetHours: 15, completedHours: 10, laggedHours: 2, color: "blue" },
      { id: "phys-thermo", subjectId: "physics", name: "Thermodynamics", targetHours: 12, completedHours: 8, laggedHours: 0, color: "cyan" },
      { id: "phys-optics", subjectId: "physics", name: "Wave Optics", targetHours: 13, completedHours: 8, laggedHours: 1, color: "purple" },
    ],
  },
  {
    id: "programming",
    name: "Computer Programming",
    color: "green",
    examDate: "2026-03-14",
    description: "OOP, STL, Templates, and Memory Management",
    subcourses: [
      { id: "prog-oop", subjectId: "programming", name: "OOP Concepts", targetHours: 15, completedHours: 14, laggedHours: 0, color: "green" },
      { id: "prog-stl", subjectId: "programming", name: "STL & Templates", targetHours: 15, completedHours: 13, laggedHours: 0, color: "cyan" },
      { id: "prog-mem", subjectId: "programming", name: "Memory Management", targetHours: 20, completedHours: 13, laggedHours: 2, color: "orange" },
    ],
  },
  {
    id: "ai",
    name: "Artificial Intelligence",
    color: "purple",
    examDate: "2026-03-25",
    description: "Search Algorithms, Neural Networks, and NLP",
    subcourses: [
      { id: "ai-search", subjectId: "ai", name: "Search Algorithms", targetHours: 12, completedHours: 8, laggedHours: 0, color: "purple" },
      { id: "ai-nn", subjectId: "ai", name: "Neural Networks", targetHours: 16, completedHours: 6, laggedHours: 3, color: "pink" },
      { id: "ai-nlp", subjectId: "ai", name: "NLP", targetHours: 12, completedHours: 4, laggedHours: 1, color: "blue" },
    ],
  },
  {
    id: "ds",
    name: "Data Structures",
    color: "pink",
    examDate: "2026-03-28",
    description: "Trees, Graphs, Hashing, and Dynamic Programming",
    subcourses: [
      { id: "ds-trees", subjectId: "ds", name: "Trees & Graphs", targetHours: 15, completedHours: 12, laggedHours: 0, color: "pink" },
      { id: "ds-hash", subjectId: "ds", name: "Hashing", targetHours: 10, completedHours: 8, laggedHours: 0, color: "orange" },
      { id: "ds-dp", subjectId: "ds", name: "Dynamic Programming", targetHours: 15, completedHours: 8, laggedHours: 2, color: "red" },
    ],
  },
  {
    id: "math",
    name: "Mathematics",
    color: "orange",
    examDate: "2026-04-02",
    description: "Linear Algebra, Calculus, and Probability",
    subcourses: [
      { id: "math-la", subjectId: "math", name: "Linear Algebra", targetHours: 14, completedHours: 10, laggedHours: 0, color: "orange" },
      { id: "math-calc", subjectId: "math", name: "Calculus", targetHours: 14, completedHours: 6, laggedHours: 2, color: "red" },
      { id: "math-prob", subjectId: "math", name: "Probability", targetHours: 12, completedHours: 6, laggedHours: 0, color: "cyan" },
    ],
  },
]

const initialSessions: StudySession[] = [
  { id: "s1", subjectId: "physics", subcourseId: "phys-mech", day: 0, startSlot: 2, duration: 2, status: "planned" },
  { id: "s2", subjectId: "programming", subcourseId: "prog-oop", day: 0, startSlot: 6, duration: 3, status: "completed" },
  { id: "s3", subjectId: "ai", subcourseId: "ai-search", day: 1, startSlot: 3, duration: 2, status: "planned" },
  { id: "s4", subjectId: "math", subcourseId: "math-la", day: 1, startSlot: 7, duration: 2, status: "missed" },
  { id: "s5", subjectId: "ds", subcourseId: "ds-trees", day: 2, startSlot: 2, duration: 2, status: "completed" },
  { id: "s6", subjectId: "physics", subcourseId: "phys-thermo", day: 2, startSlot: 6, duration: 2, status: "planned" },
  { id: "s7", subjectId: "programming", subcourseId: "prog-stl", day: 3, startSlot: 3, duration: 3, status: "completed" },
  { id: "s8", subjectId: "ai", subcourseId: "ai-nn", day: 3, startSlot: 8, duration: 2, status: "partial" },
  { id: "s9", subjectId: "math", subcourseId: "math-calc", day: 4, startSlot: 2, duration: 2, status: "planned" },
  { id: "s10", subjectId: "programming", subcourseId: "prog-mem", day: 4, startSlot: 6, duration: 2, status: "completed" },
  { id: "s11", subjectId: "ds", subcourseId: "ds-dp", day: 5, startSlot: 3, duration: 2, status: "missed" },
  { id: "s12", subjectId: "ai", subcourseId: "ai-nlp", day: 6, startSlot: 4, duration: 2, status: "planned", isLag: true },
]

const initialGamification: GamificationData = {
  xp: 1250,
  streak: 7,
  longestStreak: 14,
  totalSessions: 48,
  totalHoursStudied: 134,
  badges: [
    { id: "streak-7", name: "Week Warrior", description: "Study 7 days in a row", icon: "flame", earned: true, progress: 100, target: 7, current: 7 },
    { id: "hours-50", name: "Dedicated Learner", description: "Study 50 total hours", icon: "clock", earned: true, progress: 100, target: 50, current: 134 },
    { id: "sessions-100", name: "Century Club", description: "Complete 100 study sessions", icon: "target", earned: false, progress: 48, target: 100, current: 48 },
    { id: "streak-30", name: "Monthly Master", description: "Maintain 30-day streak", icon: "trophy", earned: false, progress: 23, target: 30, current: 7 },
  ],
}

const initialWeeklyData: WeeklyStudyData[] = [
  { day: "Mon", hours: 4.5 },
  { day: "Tue", hours: 3.0 },
  { day: "Wed", hours: 5.0 },
  { day: "Thu", hours: 4.0 },
  { day: "Fri", hours: 3.5 },
  { day: "Sat", hours: 2.0 },
  { day: "Sun", hours: 2.5 },
]

const initialData: StudyData = {
  subjects: initialSubjects,
  sessions: initialSessions,
  pomodoro: {
    mode: "focus",
    timeRemaining: 25 * 60,
    isRunning: false,
    sessionsCompleted: 0,
    selectedSubjectId: null,
  },
  gamification: initialGamification,
  weeklyStudyData: initialWeeklyData,
  accentColor: "indigo",
}

// ---- Context ----

interface StudyContextType {
  data: StudyData
  // Subject
  addSubject: (subject: Subject) => void
  updateSubject: (id: string, updates: Partial<Omit<Subject, "subcourses">>) => void
  deleteSubject: (id: string) => void
  // Subcourse
  addSubcourse: (subjectId: string, subcourse: Subcourse) => void
  updateSubcourse: (subjectId: string, subcourseId: string, updates: Partial<Subcourse>) => void
  deleteSubcourse: (subjectId: string, subcourseId: string) => void
  // Session
  addSession: (session: StudySession) => void
  updateSession: (id: string, updates: Partial<StudySession>) => void
  deleteSession: (id: string) => void
  moveSession: (id: string, day: number, startSlot: number) => void
  setSessionStatus: (id: string, status: SessionStatus) => void
  // Pomodoro
  completePomodoro: (subjectId: string | null) => void
  // Gamification
  addXP: (amount: number) => void
  incrementStreak: () => void
  // Theme
  setAccentColor: (color: AccentColor) => void
}

const StudyCtx = createContext<StudyContextType | null>(null)

export function StudyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useLocalStorage<StudyData>("eastudyflow-data-v2", initialData)

  // ---- Subject actions ----
  const addSubject = useCallback(
    (subject: Subject) =>
      setData((prev) => ({ ...prev, subjects: [...prev.subjects, subject] })),
    [setData]
  )

  const updateSubject = useCallback(
    (id: string, updates: Partial<Omit<Subject, "subcourses">>) =>
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      })),
    [setData]
  )

  const deleteSubject = useCallback(
    (id: string) =>
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== id),
        sessions: prev.sessions.filter((s) => s.subjectId !== id),
      })),
    [setData]
  )

  // ---- Subcourse actions ----
  const addSubcourse = useCallback(
    (subjectId: string, subcourse: Subcourse) =>
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === subjectId ? { ...s, subcourses: [...s.subcourses, subcourse] } : s
        ),
      })),
    [setData]
  )

  const updateSubcourse = useCallback(
    (subjectId: string, subcourseId: string, updates: Partial<Subcourse>) =>
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === subjectId
            ? {
                ...s,
                subcourses: s.subcourses.map((sc) =>
                  sc.id === subcourseId ? { ...sc, ...updates } : sc
                ),
              }
            : s
        ),
      })),
    [setData]
  )

  const deleteSubcourse = useCallback(
    (subjectId: string, subcourseId: string) =>
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === subjectId
            ? { ...s, subcourses: s.subcourses.filter((sc) => sc.id !== subcourseId) }
            : s
        ),
        sessions: prev.sessions.filter((s) => s.subcourseId !== subcourseId),
      })),
    [setData]
  )

  // ---- Session actions ----
  const addSession = useCallback(
    (session: StudySession) =>
      setData((prev) => ({ ...prev, sessions: [...prev.sessions, session] })),
    [setData]
  )

  const updateSession = useCallback(
    (id: string, updates: Partial<StudySession>) =>
      setData((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      })),
    [setData]
  )

  const deleteSession = useCallback(
    (id: string) =>
      setData((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== id),
      })),
    [setData]
  )

  const moveSession = useCallback(
    (id: string, day: number, startSlot: number) =>
      setData((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === id ? { ...s, day, startSlot } : s)),
      })),
    [setData]
  )

  /** Core reactive logic: changing session status updates subcourse hours */
  const setSessionStatus = useCallback(
    (id: string, newStatus: SessionStatus) =>
      setData((prev) => {
        const session = prev.sessions.find((s) => s.id === id)
        if (!session) return prev

        const oldStatus = session.status
        if (oldStatus === newStatus) return prev

        // Helper to update a subcourse's hours
        function adjustSubcourse(subjects: Subject[], subjectId: string, subcourseId: string, completedDelta: number, lagDelta: number) {
          return subjects.map((subj) => {
            if (subj.id !== subjectId) return subj
            return {
              ...subj,
              subcourses: subj.subcourses.map((sc) => {
                if (sc.id !== subcourseId) return sc
                return {
                  ...sc,
                  completedHours: Math.max(0, Math.round((sc.completedHours + completedDelta) * 10) / 10),
                  laggedHours: Math.max(0, Math.round((sc.laggedHours + lagDelta) * 10) / 10),
                }
              }),
            }
          })
        }

        let updatedSubjects = [...prev.subjects]
        const hours = session.duration

        // Undo old status effects
        if (oldStatus === "completed") {
          updatedSubjects = adjustSubcourse(updatedSubjects, session.subjectId, session.subcourseId, -hours, 0)
        } else if (oldStatus === "missed") {
          updatedSubjects = adjustSubcourse(updatedSubjects, session.subjectId, session.subcourseId, 0, -hours)
        } else if (oldStatus === "partial") {
          const partialHours = Math.round(hours * 0.5 * 10) / 10
          updatedSubjects = adjustSubcourse(updatedSubjects, session.subjectId, session.subcourseId, -partialHours, -(hours - partialHours))
        }

        // Apply new status effects
        if (newStatus === "completed") {
          updatedSubjects = adjustSubcourse(updatedSubjects, session.subjectId, session.subcourseId, hours, 0)
        } else if (newStatus === "missed") {
          updatedSubjects = adjustSubcourse(updatedSubjects, session.subjectId, session.subcourseId, 0, hours)
        } else if (newStatus === "partial") {
          const partialHours = Math.round(hours * 0.5 * 10) / 10
          updatedSubjects = adjustSubcourse(updatedSubjects, session.subjectId, session.subcourseId, partialHours, hours - partialHours)
        }

        return {
          ...prev,
          subjects: updatedSubjects,
          sessions: prev.sessions.map((s) => (s.id === id ? { ...s, status: newStatus } : s)),
        }
      }),
    [setData]
  )

  // ---- Pomodoro ----
  const completePomodoro = useCallback(
    (subjectId: string | null) =>
      setData((prev) => {
        const newSessions = prev.gamification.totalSessions + 1
        const newXP = prev.gamification.xp + 25
        return {
          ...prev,
          gamification: {
            ...prev.gamification,
            totalSessions: newSessions,
            totalHoursStudied: prev.gamification.totalHoursStudied + 25 / 60,
            xp: newXP,
            badges: prev.gamification.badges.map((b) => {
              if (b.id === "sessions-100") {
                const earned = newSessions >= b.target
                return { ...b, current: newSessions, progress: Math.min(100, Math.round((newSessions / b.target) * 100)), earned }
              }
              return b
            }),
          },
        }
      }),
    [setData]
  )

  const addXP = useCallback(
    (amount: number) =>
      setData((prev) => ({
        ...prev,
        gamification: { ...prev.gamification, xp: prev.gamification.xp + amount },
      })),
    [setData]
  )

  const incrementStreak = useCallback(
    () =>
      setData((prev) => {
        const newStreak = prev.gamification.streak + 1
        return {
          ...prev,
          gamification: {
            ...prev.gamification,
            streak: newStreak,
            longestStreak: Math.max(newStreak, prev.gamification.longestStreak),
            badges: prev.gamification.badges.map((b) => {
              if (b.id === "streak-7" || b.id === "streak-30") {
                return { ...b, current: newStreak, progress: Math.min(100, Math.round((newStreak / b.target) * 100)), earned: newStreak >= b.target }
              }
              return b
            }),
          },
        }
      }),
    [setData]
  )

  const setAccentColor = useCallback(
    (color: AccentColor) => setData((prev) => ({ ...prev, accentColor: color })),
    [setData]
  )

  return (
    <StudyCtx.Provider
      value={{
        data,
        addSubject,
        updateSubject,
        deleteSubject,
        addSubcourse,
        updateSubcourse,
        deleteSubcourse,
        addSession,
        updateSession,
        deleteSession,
        moveSession,
        setSessionStatus,
        completePomodoro,
        addXP,
        incrementStreak,
        setAccentColor,
      }}
    >
      {children}
    </StudyCtx.Provider>
  )
}

export function useStudy() {
  const ctx = useContext(StudyCtx)
  if (!ctx) throw new Error("useStudy must be used within StudyProvider")
  return ctx
}
