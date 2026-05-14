"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from "@repo/ui";
import { ReadinessRadar } from "@/features/dashboard/components/ReadinessRadar";
import { AICoach } from "@/features/dashboard/components/AICoach";
import { Activity, Code, Target, Zap, ArrowUpRight, TrendingUp, Sparkles, Calendar, Brain, Flame, Award, ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

/* ------------------------------------------------------------------ */
/*  Smart data — In production, from API                               */
/* ------------------------------------------------------------------ */
const hour = new Date().getHours();
const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

const stats = [
  { label: "Readiness Score", value: "78%", change: "+4% this week", icon: Activity, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { label: "Interviews", value: "12", change: "3 this week", icon: Target, color: "text-blue-400", bg: "bg-blue-500/10" },
  { label: "DSA Problems", value: "145", change: "Top 20% of peers", icon: Code, color: "text-violet-400", bg: "bg-violet-500/10" },
  { label: "Active Streak", value: "8 Days", change: "Best: 14 days", icon: Zap, color: "text-amber-400", bg: "bg-amber-500/10" },
];

const milestones = [
  { label: "First Interview", done: true },
  { label: "5 Interviews", done: true },
  { label: "Score 8+", done: false },
  { label: "10 Interviews", done: false },
  { label: "Placement Ready", done: false },
];

const dailyGoals = [
  { title: "Complete 1 mock interview", done: true },
  { title: "Solve 3 DSA problems", done: false },
  { title: "Review sharding trade-offs", done: false },
];

const careerInsights = [
  { company: "Google", fit: 72, focus: "System Design + Communication" },
  { company: "Razorpay", fit: 85, focus: "DSA + API Design" },
  { company: "Flipkart", fit: 78, focus: "System Design + Scalability" },
];

const stagger = { animate: { transition: { staggerChildren: 0.05 } } };
const fadeUp = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35 } };

/* ------------------------------------------------------------------ */
export default function DashboardPage() {
  return (
    <motion.div className="flex flex-col gap-7 w-full max-w-6xl mx-auto py-6" variants={stagger} initial="initial" animate="animate">
      {/* Hero */}
      <motion.div variants={fadeUp} className="flex items-end justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{greeting}</p>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, <span className="gradient-text">Siddharth</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-orange-400" /> 8 day streak · Next milestone: <span className="text-primary font-medium">Score 8+</span>
          </p>
        </div>
        <Button asChild className="gap-2 rounded-xl">
          <Link href="/dashboard/interviews"><Sparkles className="h-4 w-4" /> Start Interview</Link>
        </Button>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(s => (
          <motion.div key={s.label} variants={fadeUp}>
            <Card className="border-border/20 hover:border-border/40 transition-colors group">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
                <div className={`h-8 w-8 rounded-lg ${s.bg} flex items-center justify-center ${s.color}`}><s.icon className="h-4 w-4" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{s.value}</div>
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-400" />{s.change}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Row: Radar + AI Insights */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <motion.div variants={fadeUp} className="col-span-4">
          <Card className="h-full flex flex-col border-border/20">
            <CardHeader>
              <CardTitle>Skill Breakdown</CardTitle>
              <CardDescription>Competency radar from interviews and assessments.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 min-h-[300px]"><ReadinessRadar /></CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeUp} className="col-span-3">
          <AICoach />
        </motion.div>
      </div>

      {/* Row: Daily Goals + Company Fit + Journey */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Daily Goals */}
        <motion.div variants={fadeUp}>
          <Card className="border-border/20 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base"><Calendar className="h-4 w-4 text-primary" />Today&apos;s Goals</CardTitle>
              <CardDescription>Stay on track to maintain your streak.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {dailyGoals.map((g, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${g.done ? "border-emerald-500/20 bg-emerald-500/5" : "border-border/20 bg-muted/10"}`}>
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${g.done ? "bg-emerald-500 text-white" : "border border-border/40"}`}>{g.done && <span className="text-xs">✓</span>}</div>
                  <span className={`text-sm ${g.done ? "line-through text-muted-foreground" : "text-foreground"}`}>{g.title}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Company Fit */}
        <motion.div variants={fadeUp}>
          <Card className="border-border/20 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base"><Brain className="h-4 w-4 text-primary" />Company Fit Score</CardTitle>
              <CardDescription>AI-estimated readiness for target companies.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {careerInsights.map(c => (
                <div key={c.company} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1"><span className="text-sm font-medium">{c.company}</span><span className="text-xs font-mono text-primary">{c.fit}%</span></div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden"><motion.div className="h-full bg-primary rounded-full" initial={{ width: 0 }} animate={{ width: `${c.fit}%` }} transition={{ duration: 1, delay: 0.5 }} /></div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Focus: {c.focus}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Journey */}
        <motion.div variants={fadeUp}>
          <Card className="border-border/20 h-full">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base"><Award className="h-4 w-4 text-primary" />Placement Journey</CardTitle>
              <CardDescription>Your milestone progress map.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative pl-4">
                <div className="absolute left-[7px] top-1 bottom-1 w-0.5 bg-border/40" />
                {milestones.map((m, i) => (
                  <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.1 }} className="relative flex items-center gap-3 pb-4 last:pb-0">
                    <div className={`absolute left-[-9px] w-3 h-3 rounded-full border-2 ${m.done ? "bg-primary border-primary/50" : "bg-muted border-border"}`} />
                    <span className={`text-sm ml-2 ${m.done ? "text-foreground font-medium" : "text-muted-foreground"}`}>{m.label}</span>
                    {m.done && <span className="text-[10px] text-emerald-400 font-semibold">✓</span>}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
