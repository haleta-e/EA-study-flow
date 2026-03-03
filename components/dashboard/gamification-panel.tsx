"use client"

import { Flame, Clock, Target, Trophy, Zap, Star } from "lucide-react"
import { useStudy } from "@/lib/study-context"

const badgeIcons: Record<string, React.ElementType> = {
  flame: Flame,
  clock: Clock,
  target: Target,
  trophy: Trophy,
}

export function GamificationPanel() {
  const { data } = useStudy()
  const { gamification } = data

  return (
    <div className="animate-fade-in rounded-2xl border border-border/50 bg-card p-4 shadow-sm lg:p-6">
      <div className="mb-5 flex items-center gap-2">
        <Trophy className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Achievements</h2>
      </div>

      {/* XP + Streak header */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="flex flex-col items-center rounded-xl bg-primary/5 p-3">
          <Zap className="mb-1 h-5 w-5 text-primary" />
          <span className="text-lg font-bold text-foreground">{gamification.xp}</span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            XP
          </span>
        </div>
        <div className="flex flex-col items-center rounded-xl bg-amber-500/5 p-3">
          <Flame className="mb-1 h-5 w-5 text-amber-400" />
          <span className="text-lg font-bold text-foreground">{gamification.streak}</span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Streak
          </span>
        </div>
        <div className="flex flex-col items-center rounded-xl bg-emerald-500/5 p-3">
          <Star className="mb-1 h-5 w-5 text-emerald-400" />
          <span className="text-lg font-bold text-foreground">{gamification.totalSessions}</span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Sessions
          </span>
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-col gap-3">
        {gamification.badges.map((badge) => {
          const Icon = badgeIcons[badge.icon] ?? Star

          return (
            <div
              key={badge.id}
              className={`flex items-center gap-3 rounded-xl p-3 transition-all ${
                badge.earned
                  ? "bg-primary/5 border border-primary/20"
                  : "bg-secondary/30"
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  badge.earned
                    ? "bg-primary/10 text-primary"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className={`text-sm font-semibold ${badge.earned ? "text-foreground" : "text-muted-foreground"}`}>
                    {badge.name}
                  </h4>
                  {badge.earned && (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                      Earned
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{badge.description}</p>

                {/* Progress bar */}
                {!badge.earned && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>
                        {badge.current} / {badge.target}
                      </span>
                      <span>{badge.progress}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="animate-progress-fill h-full rounded-full bg-primary"
                        style={{ "--progress-width": `${badge.progress}%` } as React.CSSProperties}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
