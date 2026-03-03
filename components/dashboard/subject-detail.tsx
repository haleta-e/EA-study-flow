"use client"

import { useState, useEffect } from "react"
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  AlertTriangle,
  Plus,
  Edit2,
  Trash2,
  BarChart3,
  Layers,
  LayoutDashboard,
} from "lucide-react"
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useStudy } from "@/lib/study-context"
import { getSubjectColor, availableColors } from "@/lib/subject-colors"
import {
  getSubjectProgress,
  getSubjectTotalHours,
  getSubjectTargetHours,
  getSubjectLag,
  type Subject,
  type Subcourse,
} from "@/lib/types"

type DetailTab = "overview" | "subcourses" | "analytics"

interface SubjectDetailProps {
  subjectId: string
  onBack: () => void
}

// ---- Subcourse Form ----
function SubcourseForm({
  subjectId,
  initial,
  onSave,
  onCancel,
}: {
  subjectId: string
  initial?: Subcourse
  onSave: (sc: Subcourse) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? "")
  const [targetHours, setTargetHours] = useState(String(initial?.targetHours ?? 10))
  const [color, setColor] = useState(initial?.color ?? "blue")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      id: initial?.id ?? `sc-${Date.now()}`,
      subjectId,
      name,
      targetHours: Number(targetHours) || 10,
      completedHours: initial?.completedHours ?? 0,
      laggedHours: initial?.laggedHours ?? 0,
      color,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="sc-name" className="text-xs font-medium text-muted-foreground">
          Subcourse Name
        </Label>
        <Input
          id="sc-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mechanics"
          className="mt-1.5"
          required
        />
      </div>
      <div>
        <Label htmlFor="sc-target" className="text-xs font-medium text-muted-foreground">
          Target Hours
        </Label>
        <Input
          id="sc-target"
          type="number"
          value={targetHours}
          onChange={(e) => setTargetHours(e.target.value)}
          className="mt-1.5"
          min={1}
          required
        />
      </div>
      <div>
        <Label className="text-xs font-medium text-muted-foreground">Color</Label>
        <div className="mt-2 flex gap-2">
          {availableColors.map((c) => {
            const cs = getSubjectColor(c)
            return (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-6 w-6 rounded-full ${cs.bg} transition-all ${
                  color === c
                    ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                    : "opacity-60 hover:opacity-100"
                }`}
                aria-label={`Select ${c}`}
              />
            )
          })}
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          {initial ? "Update" : "Add Subcourse"}
        </Button>
      </div>
    </form>
  )
}

// ---- Overview Tab ----
function OverviewTab({ subject }: { subject: Subject }) {
  const { data, addSession } = useStudy()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const progress = getSubjectProgress(subject)
  const totalHours = getSubjectTotalHours(subject)
  const targetHours = getSubjectTargetHours(subject)
  const lag = getSubjectLag(subject)
  const colors = getSubjectColor(subject.color)
  const sessions = data.sessions.filter((s) => s.subjectId === subject.id)
  const completedSessions = sessions.filter((s) => s.status === "completed").length
  const missedSessions = sessions.filter((s) => s.status === "missed").length

  function getDaysRemaining(): number {
    const now = new Date()
    const exam = new Date(subject.examDate)
    return Math.max(0, Math.ceil((exam.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
  }
  const daysLeft = mounted ? getDaysRemaining() : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>Study Hours</span>
          </div>
          <p className="mt-1 text-xl font-bold text-foreground">
            {totalHours}
            <span className="text-sm font-normal text-muted-foreground"> / {targetHours}h</span>
          </p>
        </div>
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>Days Left</span>
          </div>
          <p className={`mt-1 text-xl font-bold ${daysLeft <= 7 ? "text-red-400" : daysLeft <= 14 ? "text-amber-400" : "text-foreground"}`}>
            {mounted ? daysLeft : "--"}
          </p>
        </div>
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Sessions</span>
          </div>
          <p className="mt-1 text-xl font-bold text-foreground">
            {completedSessions}
            <span className="text-sm font-normal text-muted-foreground"> / {sessions.length}</span>
          </p>
        </div>
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Missed</span>
          </div>
          <p className={`mt-1 text-xl font-bold ${missedSessions > 0 ? "text-red-400" : "text-foreground"}`}>
            {missedSessions}
          </p>
        </div>
      </div>

      {/* Overall progress */}
      <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-foreground">Overall Progress</span>
          <span className="font-bold text-foreground">{progress}%</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-secondary">
          <div
            className={`animate-progress-fill h-full rounded-full bg-gradient-to-r ${colors.gradient}`}
            style={{ "--progress-width": `${progress}%` } as React.CSSProperties}
          />
        </div>
        {lag > 0 && (
          <div className="mt-2 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-red-400">
              <AlertTriangle className="h-3 w-3" />
              <span>{lag}h total lag accumulated</span>
            </div>
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                // create one-hour lag sessions using the first subcourse as a placeholder
                const base = subject.subcourses[0]
                if (!base) return
                for (let i = 0; i < lag; i++) {
                  addSession({
                    id: `lag-${subject.id}-${Date.now()}-${i}`,
                    subjectId: subject.id,
                    subcourseId: base.id,
                    day: 0,
                    startSlot: 2,
                    duration: 1,
                    status: "planned",
                    isLag: true,
                  })
                }
              }}
            >
              Add catch‑up sessions
            </Button>
          </div>
        )}
      </div>

      {/* Subcourse quick overview */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Subcourse Breakdown</h3>
        <div className="flex flex-col gap-2">
          {subject.subcourses.map((sc) => {
            const scColors = getSubjectColor(sc.color)
            const scPct = sc.targetHours > 0 ? Math.round((sc.completedHours / sc.targetHours) * 100) : 0
            return (
              <div key={sc.id} className="flex items-center gap-3 rounded-lg bg-secondary/20 px-3 py-2.5">
                <div className={`h-2 w-2 rounded-full bg-gradient-to-r ${scColors.gradient}`} />
                <span className="flex-1 text-sm text-foreground">{sc.name}</span>
                <div className="flex items-center gap-3">
                  {sc.laggedHours > 0 && (
                    <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-400">
                      -{sc.laggedHours}h lag
                    </span>
                  )}
                  <span className="w-16 text-right text-xs font-medium text-muted-foreground">
                    {sc.completedHours}/{sc.targetHours}h
                  </span>
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-secondary">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${scColors.gradient}`}
                      style={{ width: `${scPct}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---- Subcourses Tab ----
function SubcoursesTab({ subject }: { subject: Subject }) {
  const { data, addSubcourse, updateSubcourse, deleteSubcourse } = useStudy()
  const [addOpen, setAddOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          {subject.subcourses.length} Subcourse{subject.subcourses.length !== 1 ? "s" : ""}
        </h3>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1.5 rounded-lg text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Subcourse
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Subcourse</DialogTitle>
              <DialogDescription>Add a new subcourse to {subject.name}.</DialogDescription>
            </DialogHeader>
            <SubcourseForm
              subjectId={subject.id}
              onSave={(sc) => {
                addSubcourse(subject.id, sc)
                setAddOpen(false)
              }}
              onCancel={() => setAddOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {subject.subcourses.map((sc) => {
          const scColors = getSubjectColor(sc.color)
          const pct = sc.targetHours > 0 ? Math.round((sc.completedHours / sc.targetHours) * 100) : 0
          const upcomingSessions = data.sessions.filter(
            (s) => s.subcourseId === sc.id && s.status === "planned"
          ).length

          if (editingId === sc.id) {
            return (
              <div key={sc.id} className="rounded-2xl border border-border/50 bg-card p-4">
                <SubcourseForm
                  subjectId={subject.id}
                  initial={sc}
                  onSave={(updated) => {
                    updateSubcourse(subject.id, sc.id, updated)
                    setEditingId(null)
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            )
          }

          return (
            <div
              key={sc.id}
              className={`group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 ${scColors.glow} ${
                sc.laggedHours > 0
                  ? "border-red-500/40"
                  : "border-border/50"
              }`}
            >
              {/* Top accent */}
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${scColors.gradient}`} />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className={`h-3 w-3 rounded-full bg-gradient-to-r ${scColors.gradient}`} />
                  <h4 className="font-semibold text-foreground">{sc.name}</h4>
                </div>
                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => setEditingId(sc.id)}
                    aria-label={`Edit ${sc.name}`}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteConfirmId(sc.id)}
                    aria-label={`Delete ${sc.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted-foreground">Progress</span>
                  <span className="font-bold text-foreground">{pct}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`animate-progress-fill h-full rounded-full bg-gradient-to-r ${scColors.gradient}`}
                    style={{ "--progress-width": `${pct}%` } as React.CSSProperties}
                  />
                </div>
              </div>

              {/* Info row */}
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium">
                  {sc.completedHours}h / {sc.targetHours}h
                </span>
                {upcomingSessions > 0 && (
                  <span>{upcomingSessions} upcoming</span>
                )}
              </div>

              {/* Lag badge */}
              {sc.laggedHours > 0 && (
                <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400">
                  <AlertTriangle className="h-3 w-3" />
                  {sc.laggedHours}h lagged
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Delete confirmation */}
      <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Subcourse</DialogTitle>
            <DialogDescription>
              This will permanently delete this subcourse and remove all associated sessions. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                if (deleteConfirmId) {
                  deleteSubcourse(subject.id, deleteConfirmId)
                }
                setDeleteConfirmId(null)
              }}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {subject.subcourses.length === 0 && (
        <div className="flex flex-col items-center py-12 text-center text-muted-foreground">
          <Layers className="mb-3 h-10 w-10 opacity-40" />
          <p className="text-sm font-medium">No subcourses yet</p>
          <p className="mt-1 text-xs">Add subcourses to start tracking detailed progress.</p>
        </div>
      )}
    </div>
  )
}

// ---- Analytics Tab ----
const CHART_COLORS = ["#6366f1", "#10b981", "#8b5cf6", "#ec4899", "#f59e0b", "#06b6d4", "#ef4444"]

function AnalyticsTab({ subject }: { subject: Subject }) {
  const { data } = useStudy()
  const sessions = data.sessions.filter((s) => s.subjectId === subject.id)

  // Completion per subcourse
  const barData = subject.subcourses.map((sc) => ({
    name: sc.name.length > 14 ? sc.name.slice(0, 14) + "..." : sc.name,
    completed: sc.completedHours,
    target: sc.targetHours,
    lag: sc.laggedHours,
  }))

  // Most studied / most lagged
  const sorted = [...subject.subcourses].sort((a, b) => b.completedHours - a.completedHours)
  const mostStudied = sorted[0]
  const mostLagged = [...subject.subcourses].sort((a, b) => b.laggedHours - a.laggedHours)[0]

  const totalCompleted = subject.subcourses.reduce((s, sc) => s + sc.completedHours, 0)
  const totalTarget = subject.subcourses.reduce((s, sc) => s + sc.targetHours, 0)
  const totalLag = subject.subcourses.reduce((s, sc) => s + sc.laggedHours, 0)

  return (
    <div className="flex flex-col gap-5">
      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <p className="text-xs text-muted-foreground">Total Completed</p>
          <p className="mt-1 text-lg font-bold text-foreground">{Math.round(totalCompleted * 10) / 10}h</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <p className="text-xs text-muted-foreground">Total Target</p>
          <p className="mt-1 text-lg font-bold text-foreground">{totalTarget}h</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <p className="text-xs text-muted-foreground">Most Studied</p>
          <p className="mt-1 truncate text-sm font-bold text-foreground">{mostStudied?.name ?? "N/A"}</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-4">
          <p className="text-xs text-muted-foreground">Most Lagged</p>
          <p className={`mt-1 truncate text-sm font-bold ${totalLag > 0 ? "text-red-400" : "text-foreground"}`}>
            {mostLagged && mostLagged.laggedHours > 0 ? mostLagged.name : "None"}
          </p>
        </div>
      </div>

      {/* Bar chart */}
      {subject.subcourses.length > 0 && (
        <div className="rounded-2xl border border-border/50 bg-card p-4 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Completion by Subcourse</h3>
          <ChartContainer
            config={{
              completed: { label: "Completed", color: "#6366f1" },
              lag: { label: "Lagged", color: "#ef4444" },
            }}
            className="h-[240px]"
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
                <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} stackId="a" />
                <Bar dataKey="lag" fill="#ef4444" radius={[4, 4, 0, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      )}

      {/* Distribution list */}
      <div className="rounded-2xl border border-border/50 bg-card p-4 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Hours Distribution</h3>
        <div className="flex flex-col gap-2">
          {subject.subcourses.map((sc, i) => {
            const pct = totalCompleted > 0 ? Math.round((sc.completedHours / totalCompleted) * 100) : 0
            return (
              <div key={sc.id} className="flex items-center gap-3">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                />
                <span className="flex-1 text-sm text-foreground">{sc.name}</span>
                <span className="text-xs font-medium text-muted-foreground">{sc.completedHours}h</span>
                <span className="w-10 text-right text-xs font-bold text-foreground">{pct}%</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ---- Main Subject Detail ----
const detailTabs: { id: DetailTab; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "subcourses", label: "Subcourses", icon: Layers },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
]

export function SubjectDetail({ subjectId, onBack }: SubjectDetailProps) {
  const { data } = useStudy()
  const [tab, setTab] = useState<DetailTab>("overview")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const subject = data.subjects.find((s) => s.id === subjectId)

  if (!subject) {
    return (
      <div className="flex flex-col items-center py-16 text-muted-foreground">
        <p className="text-sm">Subject not found.</p>
        <Button variant="ghost" size="sm" className="mt-2" onClick={onBack}>
          Go back
        </Button>
      </div>
    )
  }

  const colors = getSubjectColor(subject.color)
  const progress = getSubjectProgress(subject)
  const lag = getSubjectLag(subject)
  const totalHours = getSubjectTotalHours(subject)
  const targetHours = getSubjectTargetHours(subject)

  function getDaysRemaining(): number {
    const now = new Date()
    const exam = new Date(subject!.examDate)
    return Math.max(0, Math.ceil((exam.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
  }
  const daysLeft = mounted ? getDaysRemaining() : 0

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6 rounded-2xl border border-border/50 bg-card p-5 shadow-sm lg:p-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={onBack}
            aria-label="Back to subjects"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className={`h-3 w-3 rounded-full bg-gradient-to-r ${colors.gradient}`} />
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">{subject.name}</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">{subject.description}</p>
          </div>
          <div className="hidden items-center gap-4 lg:flex">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Exam in</p>
              <p className={`text-lg font-bold ${daysLeft <= 7 ? "text-red-400" : daysLeft <= 14 ? "text-amber-400" : "text-foreground"}`}>
                {mounted ? `${daysLeft}d` : "--"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Hours</p>
              <p className="text-lg font-bold text-foreground">{totalHours}/{targetHours}h</p>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Overall Progress</span>
            <div className="flex items-center gap-3">
              {lag > 0 && (
                <span className="flex items-center gap-1 text-red-400">
                  <AlertTriangle className="h-3 w-3" />
                  {lag}h lag
                </span>
              )}
              <span className="font-bold text-foreground">{progress}%</span>
            </div>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-secondary">
            <div
              className={`animate-progress-fill h-full rounded-full bg-gradient-to-r ${colors.gradient}`}
              style={{ "--progress-width": `${progress}%` } as React.CSSProperties}
            />
          </div>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="mb-5 flex gap-1 rounded-xl bg-secondary/50 p-1">
        {detailTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-all ${
              tab === t.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && <OverviewTab subject={subject} />}
      {tab === "subcourses" && <SubcoursesTab subject={subject} />}
      {tab === "analytics" && <AnalyticsTab subject={subject} />}
    </div>
  )
}
