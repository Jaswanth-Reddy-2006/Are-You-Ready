"use client";

import { motion } from "framer-motion";
import { Download, CheckCircle2, AlertCircle, Award, BarChart3, Clock, User, Briefcase, FileText } from "lucide-react";
import { Button, Card } from "@repo/ui";

interface ReportData {
  metadata: {
    reportId: string;
    generatedAt: string;
    candidateName: string;
    role: string;
    interviewType: string;
  };
  summary: {
    overallScore: number;
    readinessLevel: string;
    verdict: string;
    topStrengths: string[];
    areasForImprovement: string[];
  };
  metrics: {
    technical: number;
    communication: number;
    culturalFit: number;
    confidence: number;
  };
  breakdown: Array<{
    topic: string;
    score: number;
    feedback: string;
    critique: string;
  }>;
}

export function InterviewReport({ data }: { data: ReportData }) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-8 print:p-0 print:space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/5 pb-8">
        <div>
          <div className="flex items-center gap-2 text-primary mb-2">
            <Award className="h-5 w-5" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Official Interview Debrief</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">{data.metadata.candidateName}</h1>
          <p className="text-zinc-500 mt-1 flex items-center gap-2">
            <Briefcase className="h-4 w-4" /> {data.metadata.role} • <Clock className="h-4 w-4" /> {new Date(data.metadata.generatedAt).toLocaleDateString()}
          </p>
        </div>
        
        <div className="flex gap-3 print:hidden">
          <Button variant="outline" onClick={() => window.print()} className="rounded-xl border-white/10 bg-white/5 font-bold">
            <Download className="mr-2 h-4 w-4" /> Export PDF
          </Button>
          <Button className="rounded-xl bg-primary text-black font-bold">Share with Recruiter</Button>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-8 bg-zinc-950/40 border-white/5 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Overall Score</span>
          <div className={`text-6xl font-black ${getScoreColor(data.summary.overallScore)}`}>
            {data.summary.overallScore}%
          </div>
        </Card>

        <Card className="p-8 bg-zinc-950/40 border-white/5 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Readiness Level</span>
          <div className="text-3xl font-black text-white flex items-center gap-2">
            {data.summary.readinessLevel} 
            {data.summary.readinessLevel === "HIGH" && <CheckCircle2 className="h-6 w-6 text-emerald-400" />}
          </div>
        </Card>

        <Card className="p-8 bg-zinc-950/40 border-white/5 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Verdict</span>
          <div className="text-2xl font-black text-white uppercase italic">
            {data.summary.verdict}
          </div>
        </Card>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar Metrics */}
        <div className="space-y-6">
          <Card className="p-6 bg-zinc-900/40 border-white/5 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" /> Core Competencies
            </h3>
            
            <div className="space-y-4">
              {Object.entries(data.metrics).map(([key, value]) => (
                <div key={key}>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-zinc-400 uppercase tracking-tight">{key}</span>
                    <span className="text-white">{value}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${value}%` }}
                      className="h-full bg-primary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-zinc-900/40 border-white/5">
             <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-primary" /> Key Takeaways
             </h3>
             <div className="space-y-4">
                <div>
                   <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block mb-2">Top Strengths</span>
                   <ul className="space-y-2">
                      {data.summary.topStrengths.map(s => (
                        <li key={s} className="text-sm text-zinc-300 flex items-center gap-2">
                           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {s}
                        </li>
                      ))}
                   </ul>
                </div>
                <div>
                   <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block mb-2">Areas for Growth</span>
                   <ul className="space-y-2">
                      {data.summary.areasForImprovement.map(s => (
                        <li key={s} className="text-sm text-zinc-300 flex items-center gap-2">
                           <div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> {s}
                        </li>
                      ))}
                   </ul>
                </div>
             </div>
          </Card>
        </div>

        {/* Question Breakdown */}
        <div className="lg:col-span-2 space-y-6">
           <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Detailed Evaluation Breakdown
           </h3>
           
           <div className="space-y-4">
              {data.breakdown.map((item, i) => (
                <Card key={i} className="p-6 bg-zinc-950/20 border-white/5 hover:border-white/10 transition-colors">
                   <div className="flex justify-between items-start mb-4">
                      <h4 className="font-bold text-zinc-200">{item.topic}</h4>
                      <span className={`text-sm font-black ${getScoreColor(item.score)}`}>{item.score}/100</span>
                   </div>
                   <p className="text-sm text-zinc-400 leading-relaxed italic mb-4">
                      "{item.feedback}"
                   </p>
                   <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-widest block mb-2">Expert Critique</span>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {item.critique}
                      </p>
                   </div>
                </Card>
              ))}
           </div>
        </div>
      </div>
      
      {/* Footer Branded */}
      <div className="pt-12 border-t border-white/5 flex items-center justify-between opacity-50">
         <div className="text-[10px] font-mono text-zinc-500">
            REPORT_ID: {data.metadata.reportId}
         </div>
         <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-white uppercase tracking-widest">Are You Ready? AI OS</span>
            <div className="w-4 h-4 rounded-full bg-primary/20" />
         </div>
      </div>
    </div>
  );
}
