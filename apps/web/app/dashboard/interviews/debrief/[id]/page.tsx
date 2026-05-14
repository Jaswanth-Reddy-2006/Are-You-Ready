"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from "@repo/ui";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { ArrowLeft, Award, Brain, ChevronRight, Download, MessageSquare, Mic, TrendingUp, Zap, Clock, Target, User, Sparkles, CheckCircle2, BarChart3, GraduationCap } from "lucide-react";
import { motion, animate } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Mock data                                                          */
/* ------------------------------------------------------------------ */
const overallScore = 7.8;
const verdict = "Leaning Hire";
const verdictColor = "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
const totalDuration = "14:22";
const totalQuestions = 8;
const interviewer = { name: "Alex", style: "FAANG Interviewer", icon: Zap };
const placementProbability = 74;

const aiSummary = "You demonstrated strong architectural thinking and a solid understanding of caching strategies. Your requirements gathering was well-structured. However, you hesitated when discussing database sharding trade-offs and the CAP theorem, which are critical for senior-level system design interviews. Communication was clear overall, with some filler words that could be reduced. With focused practice on distributed consistency models, you'd be well-positioned for product-company interviews.";

const radarData = [
  { subject: "Technical", score: 82, fullMark: 100 },
  { subject: "Communication", score: 75, fullMark: 100 },
  { subject: "Problem Solving", score: 88, fullMark: 100 },
  { subject: "Confidence", score: 70, fullMark: 100 },
  { subject: "Structure", score: 85, fullMark: 100 },
  { subject: "Depth", score: 78, fullMark: 100 },
];

const confidenceTimeline = [
  { minute: 0, confidence: 80 }, { minute: 2, confidence: 75 },
  { minute: 4, confidence: 82 }, { minute: 6, confidence: 68 },
  { minute: 8, confidence: 72 }, { minute: 10, confidence: 85 },
  { minute: 12, confidence: 90 }, { minute: 14, confidence: 88 },
];

const interviewTimeline = [
  { time: "0:00", event: "Interview started", type: "system" as const },
  { time: "0:30", event: "Strong requirements gathering", type: "strong" as const },
  { time: "2:45", event: "High-level architecture — excellent", type: "strong" as const },
  { time: "5:10", event: "Struggled with sharding trade-offs", type: "weak" as const },
  { time: "7:30", event: "Great caching explanation (Redis write-through)", type: "strong" as const },
  { time: "9:15", event: "Hesitated on CAP theorem", type: "weak" as const },
  { time: "11:00", event: "Recovered well on monitoring", type: "strong" as const },
  { time: "14:22", event: "Interview concluded", type: "system" as const },
];

const strengths = [
  "Clear articulation of high-level architecture",
  "Strong caching strategy with Redis write-through",
  "Structured requirements gathering approach",
  "Good recovery when challenged on monitoring",
];
const weaknesses = [
  "Struggled with database sharding trade-offs",
  "Didn't initially mention observability/monitoring",
  "Hesitated when asked about CAP theorem specifics",
];

const fillerAnalysis = {
  total: 14, perMinute: 1.0, rating: "Average",
  words: [{ word: "um", count: 6 }, { word: "like", count: 5 }, { word: "you know", count: 3 }],
};

const recommendations = [
  { text: "Practice database sharding patterns (horizontal vs vertical partitioning).", priority: "high" },
  { text: "Study the CAP theorem with concrete examples (DynamoDB, Cassandra).", priority: "high" },
  { text: "Reduce filler words — try silent pausing instead of 'um'.", priority: "medium" },
  { text: "Add monitoring discussion (Prometheus, Grafana) to system design answers.", priority: "medium" },
  { text: "Continue strengthening caching and CDN patterns — nearly expert level.", priority: "low" },
];

const transcriptHighlights = [
  { type: "strong" as const, speaker: "You", text: "I would use a write-through cache with Redis to reduce database load on reads, with a TTL of 24 hours and an LRU eviction policy.", note: "Demonstrated strong caching knowledge with specific details." },
  { type: "weak" as const, speaker: "You", text: "I'm not sure about the exact trade-offs with sharding… I think it's about consistency?", note: "Vague answer — missed partitioning strategies and hotspot handling." },
  { type: "strong" as const, speaker: "You", text: "For monitoring, I'd use Prometheus for metrics collection, Grafana for dashboards, and set up alerts for p99 latency and error rates.", note: "Excellent recovery — specific tooling and metrics mentioned." },
];

const companyFit = [
  { company: "Google", fit: 68, gap: "Needs stronger algorithm complexity analysis" },
  { company: "Razorpay", fit: 82, gap: "Strong fit — improve communication pacing" },
  { company: "Flipkart", fit: 76, gap: "Work on database sharding for e-commerce scale" },
];

/* ------------------------------------------------------------------ */
/*  Animated counter                                                   */
/* ------------------------------------------------------------------ */
function AnimatedScore({ value, decimals = 1 }: { value: number; decimals?: number }) {
  const [display, setDisplay] = useState("0");
  useEffect(() => {
    const ctrl = animate(0, value, { duration: 1.8, ease: "easeOut", onUpdate: v => setDisplay(v.toFixed(decimals)) });
    return ctrl.stop;
  }, [value, decimals]);
  return <span>{display}</span>;
}

function AnimatedPercent({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const ctrl = animate(0, value, { duration: 1.5, ease: "easeOut", delay: 0.4, onUpdate: v => setDisplay(Math.round(v)) });
    return ctrl.stop;
  }, [value]);
  return <span>{display}%</span>;
}

/* ------------------------------------------------------------------ */
const stagger = { animate: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } };

const priorityColor: Record<string, string> = {
  high: "text-red-400 bg-red-500/10 border-red-500/20",
  medium: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  low: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

/* ------------------------------------------------------------------ */
export default function DebriefPage() {
  return (
    <div className="min-h-screen bg-background pb-20 relative">
      {/* Ambient */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] rounded-full bg-primary/[0.03] blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-violet-500/[0.02] blur-3xl" />
      </div>

      {/* Header */}
      <header className="border-b border-border/30 glass-strong sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/dashboard/interviews" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"><ArrowLeft className="h-4 w-4" /> Back</Link>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Interview with {interviewer.name} ({interviewer.style})</span>
            <Button variant="outline" size="sm" className="gap-2 rounded-lg"><Download className="h-3.5 w-3.5" />Export</Button>
          </div>
        </div>
      </header>

      <motion.div className="max-w-6xl mx-auto px-6 pt-8 space-y-7 relative z-10" variants={stagger} initial="initial" animate="animate">
        {/* ---- Cinematic Hero ---- */}
        <motion.div variants={fadeUp}>
          <Card className="overflow-hidden border-border/20 glow-sm relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
            <div className="relative p-8 flex flex-col md:flex-row items-center gap-8">
              {/* Score ring */}
              <div className="relative w-40 h-40 shrink-0">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="7" />
                  <motion.circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--primary))" strokeWidth="7" strokeLinecap="round" initial={{ strokeDasharray: "0 327" }} animate={{ strokeDasharray: `${(overallScore / 10) * 327} 327` }} transition={{ duration: 2, ease: "easeOut", delay: 0.3 }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold"><AnimatedScore value={overallScore} /></span>
                  <span className="text-xs text-muted-foreground">/10</span>
                </div>
              </div>

              <div className="flex-1 text-center md:text-left space-y-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight mb-1">Interview Debrief</h1>
                  <p className="text-muted-foreground text-sm">System Design — URL Shortener · {totalDuration} · {totalQuestions} questions · with {interviewer.name}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`inline-block px-3 py-1.5 rounded-full text-sm font-semibold border ${verdictColor}`}>{verdict}</span>
                  <span className="inline-block px-3 py-1.5 rounded-full text-sm font-semibold bg-primary/10 text-primary border border-primary/20">
                    Placement Probability: <AnimatedPercent value={placementProbability} />
                  </span>
                </div>
              </div>

              {/* Quick stats */}
              <div className="flex gap-4 shrink-0">
                {[
                  { icon: Clock, label: "Duration", value: totalDuration },
                  { icon: Target, label: "Questions", value: totalQuestions.toString() },
                  { icon: BarChart3, label: "Avg Confidence", value: "80%" },
                ].map(q => (
                  <div key={q.label} className="text-center">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 mx-auto mb-1"><q.icon className="h-4 w-4 text-primary" /></div>
                    <p className="text-[10px] text-muted-foreground">{q.label}</p>
                    <p className="text-sm font-semibold">{q.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* ---- AI Summary ---- */}
        <motion.div variants={fadeUp}>
          <Card className="border-primary/20 glow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" />AI Summary</CardTitle>
              <CardDescription>Generated by {interviewer.name} after your interview.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-foreground/85">{aiSummary}</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* ---- Timeline ---- */}
        <motion.div variants={fadeUp}>
          <Card className="border-border/20">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Clock className="h-4 w-4 text-primary" />Interview Timeline</CardTitle></CardHeader>
            <CardContent>
              <div className="relative pl-6">
                <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border/40" />
                {interviewTimeline.map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.08 }} className="relative flex items-start gap-4 pb-4 last:pb-0">
                    <div className={`absolute left-[-13px] w-3 h-3 rounded-full border-2 ${item.type === "strong" ? "bg-green-500 border-green-500/50" : item.type === "weak" ? "bg-yellow-500 border-yellow-500/50" : "bg-muted-foreground border-muted"}`} />
                    <span className="text-xs font-mono text-muted-foreground w-10 shrink-0 pt-0.5">{item.time}</span>
                    <span className={`text-sm ${item.type === "strong" ? "text-green-400" : item.type === "weak" ? "text-yellow-400" : "text-muted-foreground"}`}>{item.event}</span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* ---- Radar + Confidence ---- */}
        <div className="grid gap-5 lg:grid-cols-2">
          <motion.div variants={fadeUp}>
            <Card className="h-full border-border/20">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Brain className="h-4 w-4 text-primary" />Skill Breakdown</CardTitle></CardHeader>
              <CardContent className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={fadeUp}>
            <Card className="h-full border-border/20">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4 text-primary" />Confidence Over Time</CardTitle></CardHeader>
              <CardContent className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={confidenceTimeline}>
                    <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="minute" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <YAxis domain={[50, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                    <Area type="monotone" dataKey="confidence" stroke="hsl(var(--primary))" fill="url(#cg)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* ---- Strengths & Weaknesses ---- */}
        <div className="grid gap-5 lg:grid-cols-2">
          <motion.div variants={fadeUp}>
            <Card className="border-border/20 h-full">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Award className="h-4 w-4 text-green-400" />Strengths</CardTitle></CardHeader>
              <CardContent className="space-y-2.5">
                {strengths.map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + i * 0.08 }} className="flex items-start gap-3 p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                    <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 shrink-0" /><p className="text-sm">{s}</p>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={fadeUp}>
            <Card className="border-border/20 h-full">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Zap className="h-4 w-4 text-yellow-400" />Areas for Improvement</CardTitle></CardHeader>
              <CardContent className="space-y-2.5">
                {weaknesses.map((w, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + i * 0.08 }} className="flex items-start gap-3 p-3 rounded-xl bg-yellow-500/5 border border-yellow-500/10">
                    <ChevronRight className="h-4 w-4 text-yellow-400 mt-0.5 shrink-0" /><p className="text-sm">{w}</p>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* ---- Communication ---- */}
        <motion.div variants={fadeUp}>
          <Card className="border-border/20">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Mic className="h-4 w-4 text-primary" />Communication Analysis</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3 mb-6">
                <div className="bg-muted/20 rounded-xl p-4 text-center border border-border/15"><p className="text-3xl font-bold">{fillerAnalysis.total}</p><p className="text-xs text-muted-foreground mt-1">Total Fillers</p></div>
                <div className="bg-muted/20 rounded-xl p-4 text-center border border-border/15"><p className="text-3xl font-bold">{fillerAnalysis.perMinute}</p><p className="text-xs text-muted-foreground mt-1">Per Minute</p></div>
                <div className="bg-muted/20 rounded-xl p-4 text-center border border-border/15"><p className="text-3xl font-bold text-yellow-400">{fillerAnalysis.rating}</p><p className="text-xs text-muted-foreground mt-1">Rating</p></div>
              </div>
              <div className="flex flex-wrap gap-3">{fillerAnalysis.words.map(fw => <span key={fw.word} className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-md border border-red-500/15 text-sm">&quot;{fw.word}&quot; × {fw.count}</span>)}</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* ---- Transcript Highlights ---- */}
        <motion.div variants={fadeUp}>
          <Card className="border-border/20">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><MessageSquare className="h-4 w-4 text-primary" />Key Moments</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {transcriptHighlights.map((h, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + i * 0.1 }} className={`p-4 rounded-xl border ${h.type === "strong" ? "border-green-500/20 bg-green-500/5" : "border-yellow-500/20 bg-yellow-500/5"}`}>
                  <p className="text-sm font-medium mb-1">{h.speaker}:</p>
                  <p className="text-sm text-foreground/80 italic mb-2">&quot;{h.text}&quot;</p>
                  <p className={`text-xs font-semibold ${h.type === "strong" ? "text-green-400" : "text-yellow-400"}`}>{h.note}</p>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* ---- Company Fit + Placement Prediction ---- */}
        <motion.div variants={fadeUp}>
          <Card className="border-border/20">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><GraduationCap className="h-4 w-4 text-primary" />Company Readiness</CardTitle><CardDescription>AI-estimated fit based on this interview.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              {companyFit.map(c => (
                <div key={c.company} className="flex items-center gap-4">
                  <span className="text-sm font-medium w-24 shrink-0">{c.company}</span>
                  <div className="flex-1">
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden"><motion.div className="h-full bg-primary rounded-full" initial={{ width: 0 }} animate={{ width: `${c.fit}%` }} transition={{ duration: 1, delay: 1 }} /></div>
                  </div>
                  <span className="text-xs font-mono text-primary w-10 text-right">{c.fit}%</span>
                  <span className="text-[10px] text-muted-foreground hidden sm:inline">{c.gap}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* ---- Recommendations ---- */}
        <motion.div variants={fadeUp}>
          <Card className="border-primary/20 glow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Brain className="h-4 w-4 text-primary" />Personalized Action Plan</CardTitle>
              <CardDescription>Priority-ranked next steps based on your performance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {recommendations.map((r, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 + i * 0.08 }} className="flex items-start gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
                  <span className={`shrink-0 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${priorityColor[r.priority]}`}>{r.priority}</span>
                  <p className="text-sm">{r.text}</p>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
