export const subjectColorMap: Record<string, { bg: string; border: string; text: string; gradient: string; glow: string; light: string }> = {
  blue: {
    bg: "bg-blue-500/80",
    border: "border-blue-500",
    text: "text-blue-400",
    gradient: "from-blue-500 to-blue-600",
    glow: "hover:shadow-[0_0_24px_rgba(59,130,246,0.2)]",
    light: "bg-blue-500/10",
  },
  green: {
    bg: "bg-emerald-500/80",
    border: "border-emerald-500",
    text: "text-emerald-400",
    gradient: "from-emerald-500 to-emerald-600",
    glow: "hover:shadow-[0_0_24px_rgba(16,185,129,0.2)]",
    light: "bg-emerald-500/10",
  },
  purple: {
    bg: "bg-violet-500/80",
    border: "border-violet-500",
    text: "text-violet-400",
    gradient: "from-violet-500 to-violet-600",
    glow: "hover:shadow-[0_0_24px_rgba(139,92,246,0.2)]",
    light: "bg-violet-500/10",
  },
  pink: {
    bg: "bg-pink-500/80",
    border: "border-pink-500",
    text: "text-pink-400",
    gradient: "from-pink-500 to-pink-600",
    glow: "hover:shadow-[0_0_24px_rgba(236,72,153,0.2)]",
    light: "bg-pink-500/10",
  },
  orange: {
    bg: "bg-amber-500/80",
    border: "border-amber-500",
    text: "text-amber-400",
    gradient: "from-amber-500 to-amber-600",
    glow: "hover:shadow-[0_0_24px_rgba(245,158,11,0.2)]",
    light: "bg-amber-500/10",
  },
  red: {
    bg: "bg-red-500/80",
    border: "border-red-500",
    text: "text-red-400",
    gradient: "from-red-500 to-red-600",
    glow: "hover:shadow-[0_0_24px_rgba(239,68,68,0.2)]",
    light: "bg-red-500/10",
  },
  cyan: {
    bg: "bg-cyan-500/80",
    border: "border-cyan-500",
    text: "text-cyan-400",
    gradient: "from-cyan-500 to-cyan-600",
    glow: "hover:shadow-[0_0_24px_rgba(6,182,212,0.2)]",
    light: "bg-cyan-500/10",
  },
}

export function getSubjectColor(color: string) {
  return subjectColorMap[color] ?? subjectColorMap.blue
}

export const availableColors = Object.keys(subjectColorMap)
