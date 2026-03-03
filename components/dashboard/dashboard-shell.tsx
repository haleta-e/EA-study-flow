"use client"

import { useState, useMemo, useCallback } from "react"
import { useTheme } from "next-themes"
import { Navbar } from "./navbar"
import { Sidebar, type TabId } from "./sidebar"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"

interface DashboardShellProps {
  children: (activeTab: TabId) => React.ReactNode
}

export function DashboardShell({ children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<TabId>("dashboard")
  const { theme, setTheme } = useTheme()

  const toggleDark = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark")
  }, [theme, setTheme])

  const shortcuts = useMemo(
    () => ({
      d: toggleDark,
    }),
    [toggleDark]
  )

  useKeyboardShortcuts(shortcuts)

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-4 lg:p-6">
            {children(activeTab)}
          </div>
        </main>
      </div>
    </div>
  )
}
