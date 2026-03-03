"use client"

import { useState, useEffect } from "react"
import { CalendarDays, Plus, GripVertical, X, Check, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useStudy } from "@/lib/study-context"
import { getSubjectColor } from "@/lib/subject-colors"
import type { StudySession } from "@/lib/types"

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const timeSlots = [
  "6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM",
  "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM",
  "6 PM", "7 PM", "8 PM", "9 PM", "10 PM",
]

function AddSessionForm({ onSave, onCancel }: { onSave: (s: StudySession) => void; onCancel: () => void }) {
  const { data } = useStudy()
  const [subjectId, setSubjectId] = useState(data.subjects[0]?.id ?? "")
  const [subcourseId, setSubcourseId] = useState<string>(
    data.subjects[0]?.subcourses[0]?.id ?? ""
  )
  const [day, setDay] = useState("0")
  const [startSlot, setStartSlot] = useState("2")
  const [duration, setDuration] = useState("2")
  const [isLag, setIsLag] = useState(false)

  // when subject changes, reset subcourse selection
  useEffect(() => {
    const subj = data.subjects.find((s) => s.id === subjectId)
    setSubcourseId(subj?.subcourses[0]?.id ?? "")
  }, [subjectId, data.subjects])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      id: `session-${Date.now()}`,
      subjectId,
      subcourseId,
      day: parseInt(day),
      startSlot: parseInt(startSlot),
      duration: parseInt(duration),
      status: "planned",
      isLag: isLag ? true : undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <Label className="text-xs font-medium text-muted-foreground">Subject</Label>
        <Select value={subjectId} onValueChange={setSubjectId}>
          <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
          <SelectContent>
            {data.subjects.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {/** show subcourse picker once a subject has been chosen */}
      <div>
        <Label className="text-xs font-medium text-muted-foreground">Subtopic</Label>
        <Select value={subcourseId} onValueChange={setSubcourseId}>
          <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
          <SelectContent>
            {data.subjects
              .find((s) => s.id === subjectId)
              ?.subcourses.map((sc) => (
                <SelectItem key={sc.id} value={sc.id}>
                  {sc.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <input
          id="lag-checkbox"
          type="checkbox"
          checked={isLag}
          onChange={(e) => setIsLag(e.target.checked)}
        />
        <Label htmlFor="lag-checkbox" className="text-xs font-medium text-muted-foreground">
          Lag / catch-up session
        </Label>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs font-medium text-muted-foreground">Day</Label>
          <Select value={day} onValueChange={setDay}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              {days.map((d, i) => (
                <SelectItem key={d} value={String(i)}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs font-medium text-muted-foreground">Start</Label>
          <Select value={startSlot} onValueChange={setStartSlot}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              {timeSlots.map((t, i) => (
                <SelectItem key={t} value={String(i)}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs font-medium text-muted-foreground">Hours</Label>
          <Select value={duration} onValueChange={setDuration}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4].map((d) => (
                <SelectItem key={d} value={String(d)}>{d}h</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
        <Button type="submit" size="sm">Add Session</Button>
      </div>
    </form>
  )
}

export function WeeklySchedule() {
  const { data, addSession, deleteSession, moveSession, setSessionStatus } = useStudy()
  // helper for the old weekly‑schedule UI; toggles between planned/completed
  const toggleSessionComplete = (id: string) => {
    const sess = data.sessions.find((s) => s.id === id)
    if (!sess) return
    const next: "planned" | "completed" = sess.status === "completed" ? "planned" : "completed"
    setSessionStatus(id, next)
  }
  const [addOpen, setAddOpen] = useState(false)
  const [draggedId, setDraggedId] = useState<string | null>(null)

  const sessions = data.sessions
  const subjects = data.subjects

  function getSubjectForSession(session: StudySession) {
    return subjects.find((s) => s.id === session.subjectId)
  }

  function getBlockForCell(day: number, slot: number): StudySession | null {
    return sessions.find((s) => s.day === day && s.startSlot === slot) ?? null
  }

  function isOccupied(day: number, slot: number): boolean {
    return sessions.some(
      (s) => s.day === day && slot > s.startSlot && slot < s.startSlot + s.duration
    )
  }

  function handleDragStart(e: React.DragEvent, sessionId: string) {
    e.dataTransfer.setData("text/plain", sessionId)
    setDraggedId(sessionId)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
  }

  function handleDrop(e: React.DragEvent, day: number, slot: number) {
    e.preventDefault()
    const sessionId = e.dataTransfer.getData("text/plain")
    if (sessionId) {
      // Check for overlaps
      const session = sessions.find((s) => s.id === sessionId)
      if (!session) return
      const wouldOverlap = sessions.some(
        (s) =>
          s.id !== sessionId &&
          s.day === day &&
          slot < s.startSlot + s.duration &&
          slot + session.duration > s.startSlot
      )
      if (!wouldOverlap) {
        moveSession(sessionId, day, slot)
      }
    }
    setDraggedId(null)
  }

  return (
    <div className="animate-fade-in rounded-2xl border border-border/50 bg-card p-4 shadow-sm lg:p-6" style={{ animationDelay: "0.1s" }}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Weekly Planner</h2>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1.5 rounded-lg text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Session
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Study Session</DialogTitle>
            </DialogHeader>
            <AddSessionForm
              onSave={(s) => { addSession(s); setAddOpen(false) }}
              onCancel={() => setAddOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Day headers */}
          <div className="mb-2 grid grid-cols-[60px_repeat(7,1fr)] gap-1">
            <div />
            {days.map((day) => (
              <div key={day} className="py-2 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          {/* Time grid */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] gap-1">
            {timeSlots.map((time, slotIndex) => (
              <div key={time} className="contents">
                <div className="flex items-start justify-end pr-2 pt-1 text-[10px] font-medium text-muted-foreground">
                  {time}
                </div>
                {days.map((_, dayIndex) => {
                  const block = getBlockForCell(dayIndex, slotIndex)
                  const occupied = isOccupied(dayIndex, slotIndex)

                  if (occupied) return <div key={dayIndex} />

                  if (block) {
                    const subject = getSubjectForSession(block)
                    // lag sessions get a distinct red theme regardless of subject color
                    const colors = getSubjectColor(block.isLag ? "red" : subject?.color ?? "blue")
                    return (
                      <div
                        key={dayIndex}
                        draggable
                        onDragStart={(e) => handleDragStart(e, block.id)}
                        className={cn(
                          "group relative cursor-grab rounded-lg border-l-2 px-2 py-1.5 transition-all duration-300 hover:scale-[1.03] hover:shadow-md active:cursor-grabbing",
                          colors.bg,
                          colors.border,
                          block.status === "completed" && "opacity-60",
                          draggedId === block.id && "opacity-40",
                          block.isLag && "border-red-400/80" // highlight lag sessions
                        )}
                        style={{ gridRow: `span ${block.duration}` }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-1">
                            <GripVertical className="h-3 w-3 text-white/50" />
                            <p className="flex items-center gap-1 text-xs font-semibold text-white">
                              {/* show subcourse name if available */}
                              {data.subjects
                                .find((s) => s.id === block.subjectId)
                                ?.subcourses.find((sc) => sc.id === block.subcourseId)
                                ?.name ?? subject?.name ?? "Unknown"}
                              {block.isLag && <Zap className="h-3 w-3 text-white/80" title="Lag session" />}
                            </p>
                            {block.isLag && (
                              <span className="ml-1 rounded bg-red-500 px-1 text-[10px] font-bold text-white">
                                LAG
                              </span>
                            )}
                          </div>
                          <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              onClick={() => toggleSessionComplete(block.id)}
                              className="rounded p-0.5 text-white/70 hover:text-white"
                              aria-label="Toggle complete"
                            >
                              <Check className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => deleteSession(block.id)}
                              className="rounded p-0.5 text-white/70 hover:text-white"
                              aria-label="Delete session"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[10px] text-white/70">{block.duration}h</p>
                        {/* Progress line */}
                        <div className="mt-1 h-0.5 w-full overflow-hidden rounded-full bg-white/20">
                          <div
                            className="animate-progress-fill h-full rounded-full bg-white/60"
                            style={{ "--progress-width": `${subject?.progress ?? 0}%` } as React.CSSProperties}
                          />
                        </div>
                        {block.completed && (
                          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/20">
                            <Check className="h-5 w-5 text-white" />
                          </div>
                        )}
                      </div>
                    )
                  }

                  return (
                    <div
                      key={dayIndex}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, dayIndex, slotIndex)}
                      className="min-h-[36px] rounded-md border border-transparent transition-colors hover:border-border/50 hover:bg-secondary/30"
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
