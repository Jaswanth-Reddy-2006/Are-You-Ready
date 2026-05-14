"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@repo/ui/src/utils";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Video,
  BrainCircuit,
  ActivitySquare,
  FileText,
  LineChart,
  BookOpen,
  Settings,
  Sparkles,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/interviews", icon: Video, label: "Interviews" },
  { href: "/dashboard/aptitude", icon: BrainCircuit, label: "Aptitude" },
  { href: "/dashboard/readiness", icon: ActivitySquare, label: "Readiness" },
  { href: "/dashboard/resume", icon: FileText, label: "Resume" },
  { href: "/dashboard/analytics", icon: LineChart, label: "Analytics" },
  { href: "/dashboard/subjects", icon: BookOpen, label: "Subjects" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border/30 bg-card/50 backdrop-blur-xl md:flex">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-border/30 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 glow-sm">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <Link href="/dashboard" className="flex flex-col">
          <span className="text-sm font-bold tracking-tight">Are You Ready?</span>
          <span className="text-[10px] text-muted-foreground tracking-wider uppercase">
            Placement AI
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-auto py-4 scrollbar-thin">
        <nav className="grid items-start gap-0.5 px-3 text-sm font-medium">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-muted-foreground transition-colors duration-200 hover:text-foreground hover:bg-muted/50",
                  isActive && "text-foreground"
                )}
              >
                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-primary/10 border border-primary/20"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <item.icon
                  className={cn(
                    "relative z-10 h-4 w-4 transition-colors",
                    isActive && "text-primary"
                  )}
                />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t border-border/30 p-3">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground hover:bg-muted/50"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
