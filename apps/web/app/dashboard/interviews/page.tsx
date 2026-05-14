"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui";
import { Play, History, Brain, Code2, Users, ArrowRight, Clock, Star, User, Zap, GraduationCap, Briefcase } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";

const interviewTypes = [
  { id: "System Design", title: "System Design", desc: "Architecture, scalability, and distributed systems.", icon: Brain, color: "from-violet-500/20 to-purple-500/20", badge: "Popular" },
  { id: "Technical", title: "Technical", desc: "Data structures, algorithms, and CS fundamentals.", icon: Code2, color: "from-blue-500/20 to-cyan-500/20", badge: null },
  { id: "HR", title: "HR & Behavioral", desc: "Behavioral, leadership principles, and cultural fit.", icon: Users, color: "from-emerald-500/20 to-teal-500/20", badge: null },
];

const personalities = [
  { id: "friendly_mentor", name: "Dr. Priya", style: "Friendly Mentor", desc: "Supportive, educational, and encouraging.", icon: GraduationCap, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { id: "faang_interviewer", name: "Alex", style: "FAANG Interviewer", desc: "Direct, analytical, high-pressure.", icon: Zap, color: "text-violet-400 bg-violet-500/10 border-violet-500/20" },
  { id: "startup_founder", name: "Ravi", style: "Startup Founder", desc: "Fast-paced, pragmatic, product-focused.", icon: Briefcase, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { id: "strict_technical", name: "Prof. Kumar", style: "Strict Technical", desc: "Rigorous, optimization-obsessed.", icon: Brain, color: "text-red-400 bg-red-500/10 border-red-500/20" },
  { id: "hr_recruiter", name: "Meera", style: "HR Recruiter", desc: "Warm, conversational, culture-fit focused.", icon: User, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
];

const recentSessions = [
  { title: "System Design — TinyURL", date: "May 12, 2026", duration: "14 min", verdict: "Strong Hire", verdictColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", score: 8.5, interviewer: "Alex" },
  { title: "DSA — Arrays & Strings", date: "May 10, 2026", duration: "22 min", verdict: "Leaning Hire", verdictColor: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", score: 6.5, interviewer: "Prof. Kumar" },
  { title: "HR — Behavioral", date: "May 8, 2026", duration: "18 min", verdict: "Hire", verdictColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", score: 7.2, interviewer: "Meera" },
];

const stagger = { animate: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } };

export default function InterviewsPage() {
  const [selectedType, setSelectedType] = useState("System Design");
  const [selectedPersonality, setSelectedPersonality] = useState("faang_interviewer");

  const roomUrl = `/dashboard/interviews/room?type=${encodeURIComponent(selectedType)}&personality=${selectedPersonality}`;

  return (
    <motion.div className="flex flex-col gap-8 w-full max-w-6xl mx-auto py-6" variants={stagger} initial="initial" animate="animate">
      <motion.div variants={fadeUp}>
        <h1 className="text-3xl font-bold tracking-tight">Mock Interviews</h1>
        <p className="text-muted-foreground text-sm mt-1">Choose your interview type, pick an interviewer personality, and start practicing.</p>
      </motion.div>

      {/* Step 1: Interview Type */}
      <motion.div variants={fadeUp} className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">1. Interview Type</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {interviewTypes.map(t => (
            <button key={t.id} onClick={() => setSelectedType(t.id)} className="text-left">
              <Card className={`relative overflow-hidden transition-all duration-200 cursor-pointer ${selectedType === t.id ? "border-primary/50 ring-1 ring-primary/30" : "border-border/20 hover:border-border/40"}`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${t.color} ${selectedType === t.id ? "opacity-100" : "opacity-0"} transition-opacity duration-300`} />
                <CardHeader className="relative z-10 pb-2">
                  <div className="flex items-center justify-between mb-1">
                    <div className="h-9 w-9 rounded-lg bg-muted/50 flex items-center justify-center"><t.icon className="h-4 w-4 text-primary" /></div>
                    {t.badge && <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{t.badge}</span>}
                  </div>
                  <CardTitle className="text-base">{t.title}</CardTitle>
                  <CardDescription className="text-xs">{t.desc}</CardDescription>
                </CardHeader>
              </Card>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Step 2: Personality */}
      <motion.div variants={fadeUp} className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">2. Interviewer Personality</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {personalities.map(p => (
            <button key={p.id} onClick={() => setSelectedPersonality(p.id)} className="text-left">
              <Card className={`transition-all duration-200 cursor-pointer h-full ${selectedPersonality === p.id ? "border-primary/50 ring-1 ring-primary/30" : "border-border/20 hover:border-border/40"}`}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${p.color}`}><p.icon className="h-4 w-4" /></div>
                    <div>
                      <p className="text-sm font-semibold leading-tight">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">{p.style}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Start Button */}
      <motion.div variants={fadeUp}>
        <Button className="w-full md:w-auto rounded-xl gap-2 h-12 px-8 text-base" asChild>
          <Link href={roomUrl}><Play className="w-5 h-5" /> Start Interview with {personalities.find(p => p.id === selectedPersonality)?.name}</Link>
        </Button>
      </motion.div>

      {/* Recent Sessions */}
      <motion.div variants={fadeUp} className="space-y-4 mt-4">
        <h2 className="text-lg font-semibold flex items-center gap-2"><History className="w-4 h-4 text-muted-foreground" /> Recent Sessions</h2>
        <div className="space-y-3">
          {recentSessions.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.08 }}>
              <Link href="/dashboard/interviews/debrief/demo">
                <Card className="border-border/20 hover:border-border/40 transition-colors group cursor-pointer">
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-muted/30 flex items-center justify-center shrink-0"><Star className="h-4 w-4 text-muted-foreground" /></div>
                      <div>
                        <p className="font-medium text-sm">{s.title}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                          {s.date} <span className="text-border">·</span> <Clock className="h-3 w-3" />{s.duration} <span className="text-border">·</span> with {s.interviewer}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${s.verdictColor}`}>{s.verdict}</span>
                        <p className="text-xs text-muted-foreground mt-1">{s.score}/10</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
