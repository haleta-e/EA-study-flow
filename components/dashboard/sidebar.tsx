"use client"

import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  BarChart3,
  Timer,
  Trophy,
  Clock,
  Settings,
  X,
  Palette,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useStudy } from "@/lib/study-context"
import type { AccentColor } from "@/lib/types"

export type TabId = "dashboard" | "planner" | "subjects" | "timer" | "exams" | "analytics" | "achievements"

const navItems: { id: TabId; label: string; icon: React.ElementType; shortcut?: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "planner", label: "Weekly Plan", icon: CalendarDays },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "timer", label: "Pomodoro", icon: Timer },
  { id: "exams", label: "Exams", icon: Clock },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "achievements", label: "Achievements", icon: Trophy },
]

const accentColors: { id: AccentColor; label: string; class: string }[] = [
  { id: "indigo", label: "Indigo", class: "bg-indigo-500" },
  { id: "emerald", label: "Emerald", class: "bg-emerald-500" },
  { id: "rose", label: "Rose", class: "bg-rose-500" },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

export function Sidebar({ open, onClose, activeTab, onTabChange }: SidebarProps) {
  const { data, setAccentColor } = useStudy()

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border/50 bg-card/95 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Mobile close button */}
        <div className="flex h-16 items-center justify-between border-b border-border/50 px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-sm font-bold text-primary-foreground">EA</span>
            </div>
            <span className="text-lg font-bold text-foreground">EA Study Flow</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close sidebar">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3 pt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id)
                onClose()
              }}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                activeTab === item.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Accent color picker */}
        <div className="border-t border-border/50 p-3">
          <div className="rounded-xl bg-secondary/30 p-3">
            <div className="mb-2 flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Accent Color</p>
            </div>
            <div className="flex gap-2">
              {accentColors.map((color) => (
                <button
                  key={color.id}
                  onClick={() => setAccentColor(color.id)}
                  className={cn(
                    "h-6 w-6 rounded-full transition-all",
                    color.class,
                    data.accentColor === color.id
                      ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                      : "opacity-50 hover:opacity-80"
                  )}
                  aria-label={`Set accent to ${color.label}`}
                />
              ))}
            </div>
          </div>

          <div className="mt-2 rounded-xl bg-primary/5 p-3">
            <p className="text-xs font-medium text-primary">Keyboard Shortcuts</p>
            <div className="mt-1.5 flex flex-col gap-0.5 text-[10px] text-muted-foreground">
              <span><kbd className="rounded bg-secondary px-1 py-0.5 font-mono text-foreground">N</kbd> New session</span>
              <span><kbd className="rounded bg-secondary px-1 py-0.5 font-mono text-foreground">T</kbd> Start/Pause timer</span>
              <span><kbd className="rounded bg-secondary px-1 py-0.5 font-mono text-foreground">D</kbd> Toggle dark mode</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
