"use client"

import { useState } from "react"
import { BookOpen, Calendar, Edit2, Plus, Trash2, X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useStudy } from "@/lib/study-context"
import { getSubjectColor, availableColors } from "@/lib/subject-colors"
import type { Subject } from "@/lib/types"

function SubjectForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Subject
  onSave: (subject: Subject) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [examDate, setExamDate] = useState(initial?.examDate ?? "")
  const [targetHours, setTargetHours] = useState(String(initial?.targetHours ?? 40))
  const [color, setColor] = useState(initial?.color ?? "blue")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      id: initial?.id ?? `subject-${Date.now()}`,
      name,
      description,
      examDate,
      targetHours: Number(targetHours) || 40,
      totalHours: initial?.totalHours ?? 0,
      progress: initial?.progress ?? 0,
      color,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">Subject Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Physics"
          className="mt-1.5"
          required
        />
      </div>
      <div>
        <Label htmlFor="desc" className="text-xs font-medium text-muted-foreground">Description</Label>
        <Input
          id="desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Mechanics, Optics"
          className="mt-1.5"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="exam" className="text-xs font-medium text-muted-foreground">Exam Date</Label>
          <Input
            id="exam"
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="mt-1.5"
            required
          />
        </div>
        <div>
          <Label htmlFor="target" className="text-xs font-medium text-muted-foreground">Target Hours</Label>
          <Input
            id="target"
            type="number"
            value={targetHours}
            onChange={(e) => setTargetHours(e.target.value)}
            className="mt-1.5"
            min={1}
            required
          />
        </div>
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
                className={`h-7 w-7 rounded-full ${cs.bg} transition-all ${
                  color === c ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : "opacity-60 hover:opacity-100"
                }`}
                aria-label={`Select ${c} color`}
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
          {initial ? "Update" : "Add Subject"}
        </Button>
      </div>
    </form>
  )
}

export function SubjectManager() {
  const { data, addSubject, updateSubject, deleteSubject } = useStudy()
  const [addOpen, setAddOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  return (
    <div className="animate-fade-in">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Subjects</h2>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1.5 rounded-lg text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Subject
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Subject</DialogTitle>
            </DialogHeader>
            <SubjectForm
              onSave={(s) => {
                addSubject(s)
                setAddOpen(false)
              }}
              onCancel={() => setAddOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.subjects.map((subject) => {
          const colors = getSubjectColor(subject.color)

          if (editingId === subject.id) {
            return (
              <div key={subject.id} className="rounded-2xl border border-border/50 bg-card p-4 shadow-sm">
                <SubjectForm
                  initial={subject}
                  onSave={(s) => {
                    updateSubject(s.id, s)
                    setEditingId(null)
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            )
          }

          return (
            <div
              key={subject.id}
              className={`group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 ${colors.glow}`}
            >
              {/* Top accent */}
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${colors.gradient}`} />

              <div className="flex items-start justify-between">
                <h3 className="mt-1 font-semibold text-foreground">{subject.name}</h3>
                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => setEditingId(subject.id)}
                    aria-label={`Edit ${subject.name}`}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteSubject(subject.id)}
                    aria-label={`Delete ${subject.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {subject.description}
              </p>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted-foreground">Progress</span>
                  <span className="font-bold text-foreground">{subject.progress}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`animate-progress-fill h-full rounded-full bg-gradient-to-r ${colors.gradient}`}
                    style={{ "--progress-width": `${subject.progress}%` } as React.CSSProperties}
                  />
                </div>
              </div>

              {/* Stats row */}
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    {new Date(subject.examDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <span className="font-medium">
                  {subject.totalHours}h / {subject.targetHours}h
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
