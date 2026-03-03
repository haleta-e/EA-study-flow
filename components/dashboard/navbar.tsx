"use client"

import { useTheme } from "next-themes"
import { Moon, Sun, Menu, LayoutDashboard, CalendarDays, BookOpen, Timer, Clock, BarChart3, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { TabId } from "./sidebar"

const mobileNavItems: { id: TabId; icon: React.ElementType; label: string }[] = [
  { id: "dashboard", icon: LayoutDashboard, label: "Home" },
  { id: "planner", icon: CalendarDays, label: "Plan" },
  { id: "timer", icon: Timer, label: "Timer" },
  { id: "analytics", icon: BarChart3, label: "Stats" },
  { id: "achievements", icon: Trophy, label: "Badges" },
]

interface NavbarProps {
  onToggleSidebar: () => void
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

export function Navbar({ onToggleSidebar, activeTab, onTabChange }: NavbarProps) {
  const { theme, setTheme } = useTheme()

  return (
    <>
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-border/50 bg-card/80 px-4 backdrop-blur-xl lg:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <span className="text-sm font-bold text-primary-foreground">EA</span>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">
              EA Study Flow
              <span className="ml-1 text-xs font-medium text-primary">Pro</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-lg text-muted-foreground hover:text-foreground"
            aria-label="Toggle dark mode"
          >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
          <Avatar className="h-8 w-8 border border-border">
            <AvatarFallback className="bg-secondary text-xs font-medium text-secondary-foreground">
              JD
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-border/50 bg-card/95 px-2 py-1.5 backdrop-blur-xl lg:hidden">
        {mobileNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium transition-colors",
              activeTab === item.id
                ? "text-primary"
                : "text-muted-foreground"
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </button>
        ))}
      </nav>
    </>
  )
}
