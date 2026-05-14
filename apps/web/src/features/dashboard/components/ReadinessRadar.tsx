"use client";

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { motion } from "framer-motion";

const data = [
  { subject: "Data Structures", A: 85, fullMark: 100 },
  { subject: "System Design", A: 65, fullMark: 100 },
  { subject: "Communication", A: 90, fullMark: 100 },
  { subject: "Problem Solving", A: 75, fullMark: 100 },
  { subject: "Core Subjects", A: 80, fullMark: 100 },
  { subject: "Aptitude", A: 70, fullMark: 100 },
];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">{payload[0].payload.subject}</p>
        <p className="text-lg font-bold text-primary">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

export function ReadinessRadar() {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full h-full min-h-[300px] relative group"
    >
      <div className="absolute inset-0 bg-radial-gradient from-primary/5 to-transparent pointer-events-none" />
      
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.05)" radialLines={false} />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10, fontWeight: 600, letterSpacing: "0.05em" }} 
          />
          <PolarRadiusAxis 
            angle={30} 
            domain={[0, 100]} 
            tick={false} 
            axisLine={false} 
          />
          <Tooltip content={<CustomTooltip />} cursor={false} />
          <Radar
            name="Readiness Score"
            dataKey="A"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fill="url(#radarGradient)"
            fillOpacity={0.6}
            animationBegin={300}
            animationDuration={1500}
            animationEasing="ease-out"
          />
          <defs>
            <linearGradient id="radarGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
            </linearGradient>
          </defs>
        </RadarChart>
      </ResponsiveContainer>
      
      {/* Decorative Overlay */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border border-primary/10 animate-ping opacity-20 pointer-events-none" />
    </motion.div>
  );
}
