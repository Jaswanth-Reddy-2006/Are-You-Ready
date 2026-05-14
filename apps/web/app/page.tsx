"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles, Brain, Zap, Shield, BarChart3, ArrowRight, Github, Twitter, Layers, Cpu, Globe } from "lucide-react";
import Link from "next/link";
import { Button } from "@repo/ui";

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function FeatureCard({ icon: Icon, title, description, delay }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="group p-8 rounded-[2rem] bg-zinc-950/40 border border-white/5 hover:border-white/10 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 mb-6 group-hover:scale-110 transition-transform duration-500">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{title}</h3>
        <p className="text-zinc-400 leading-relaxed text-sm">{description}</p>
      </div>
    </motion.div>
  );
}

function ArchitectureNode({ icon: Icon, title, desc, color }: any) {
  return (
    <div className="flex flex-col items-center gap-4 group">
      <motion.div 
        whileHover={{ scale: 1.1, rotate: 5 }}
        className={`w-20 h-20 rounded-3xl bg-zinc-900 border border-white/10 flex items-center justify-center relative shadow-2xl ${color}`}
      >
        <div className="absolute inset-0 rounded-3xl blur-2xl opacity-20 bg-current" />
        <Icon className="h-10 w-10 relative z-10" />
      </motion.div>
      <div className="text-center">
        <h4 className="text-white font-bold text-sm">{title}</h4>
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">{desc}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -200]);

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-300 selection:bg-primary/30 selection:text-white font-inter">
      {/* Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-600/5 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-50" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-20 z-50 px-8 flex items-center justify-between glass-strong border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="h-6 w-6 text-black fill-black" />
          </div>
          <span className="text-xl font-black tracking-tighter text-white">ARE YOU READY?</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          {["Features", "Engine", "Architecture", "Pricing"].map((item) => (
            <Link key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium hover:text-white transition-colors">
              {item}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" className="hidden sm:flex text-sm font-bold">Sign In</Button>
          </Link>
          <Link href="/dashboard">
            <Button className="rounded-full px-6 font-bold bg-white text-black hover:bg-zinc-200">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Phase 7: Production Intelligence Live</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-black tracking-tighter text-white leading-[0.9] mb-8"
          >
            MASTER YOUR <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-400 to-blue-500">PLACEMENT FATE.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="max-w-2xl text-lg md:text-xl text-zinc-400 leading-relaxed mb-12"
          >
            A production-grade AI-powered placement readiness operating system. 
            Simulate high-pressure interviews with specialized AI personas and real-time analytics.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link href="/dashboard">
              <Button size="lg" className="rounded-2xl px-10 h-16 text-lg font-bold bg-primary text-black hover:bg-primary/90 shadow-2xl shadow-primary/20">
                Start Free Interview
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="rounded-2xl px-10 h-16 text-lg font-bold border-white/10 bg-white/5 hover:bg-white/10">
              Watch Demo
            </Button>
          </motion.div>

          {/* Cinematic Orb Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-20 relative w-full max-w-4xl aspect-video rounded-[3rem] border border-white/10 bg-zinc-950/50 backdrop-blur-3xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] group"
          >
             <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent opacity-20" />
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-48 h-48 rounded-full bg-primary/20 blur-[80px] animate-pulse" />
                <Brain className="h-24 w-24 text-primary relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
             </div>
             
             {/* Floating UI Elements */}
             <div className="absolute top-12 left-12 p-4 rounded-2xl glass-strong border-white/10">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-white/40 uppercase">AI Persona: Alex (FAANG)</span>
                </div>
                <div className="h-1.5 w-32 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full w-[75%] bg-primary" />
                </div>
             </div>
             
             <div className="absolute bottom-12 right-12 p-4 rounded-2xl glass-strong border-white/10">
                <BarChart3 className="h-5 w-5 text-primary mb-2" />
                <span className="text-[10px] font-bold text-white/40 uppercase">Readiness: 94%</span>
             </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-4">ENGINEERED FOR EXCELLENCE</h2>
            <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">The Complete Readiness Stack</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={Brain} 
              title="Resume-Aware AI" 
              description="Our engine analyzes your projects and skills to generate personalized follow-up questions that challenge your real-world knowledge."
              delay={0.1}
            />
            <FeatureCard 
              icon={Zap} 
              title="High-Fidelity Voice" 
              description="Realistic ElevenLabs integration provides a human-like interview experience with natural pauses and emotional tonality."
              delay={0.2}
            />
            <FeatureCard 
              icon={BarChart3} 
              title="Real-time Analytics" 
              description="Track your confidence, filler word count, and technical accuracy as you speak with our proprietary readiness engine."
              delay={0.3}
            />
            <FeatureCard 
              icon={Shield} 
              title="Production Hardened" 
              description="Built with a scalable monorepo architecture, Redis caching, and production-grade Docker infrastructure."
              delay={0.4}
            />
            <FeatureCard 
              icon={Layers} 
              title="Multi-Persona Engine" 
              description="Choose from FAANG Interviewers, Startup Founders, or Friendly Mentors, each with distinct behavioral traits."
              delay={0.5}
            />
            <FeatureCard 
              icon={Cpu} 
              title="Neural Debrief" 
              description="Receive comprehensive post-interview reports with placement predictions and personalized learning paths."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="architecture" className="py-32 px-8 bg-zinc-950/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-4">SYSTEM ARCHITECTURE</h2>
            <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">How the Intelligence Flows</p>
          </div>

          <div className="relative p-12 rounded-[3rem] border border-white/5 bg-zinc-950 shadow-inner overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
              <ArchitectureNode icon={Globe} title="Web Frontend" desc="Next.js 15 App Router" color="text-emerald-400" />
              <div className="hidden md:block w-12 h-px bg-white/10 relative">
                 <div className="absolute top-1/2 left-0 w-2 h-2 rounded-full bg-primary -translate-y-1/2 animate-ping" />
              </div>
              <ArchitectureNode icon={Layers} title="API Gateway" desc="Express + Socket.io" color="text-violet-400" />
              <div className="hidden md:block w-12 h-px bg-white/10" />
              <ArchitectureNode icon={Cpu} title="AI Engine" desc="FastAPI + LLM" color="text-amber-400" />
            </div>

            <div className="mt-16 pt-16 border-t border-white/5 grid grid-cols-2 md:grid-cols-4 gap-8">
               <div className="text-center">
                  <h5 className="text-white font-bold mb-1">Turborepo</h5>
                  <p className="text-[10px] text-zinc-500 uppercase">Monorepo</p>
               </div>
               <div className="text-center">
                  <h5 className="text-white font-bold mb-1">Prisma</h5>
                  <p className="text-[10px] text-zinc-500 uppercase">ORM</p>
               </div>
               <div className="text-center">
                  <h5 className="text-white font-bold mb-1">Redis</h5>
                  <p className="text-[10px] text-zinc-500 uppercase">Caching</p>
               </div>
               <div className="text-center">
                  <h5 className="text-white font-bold mb-1">Docker</h5>
                  <p className="text-[10px] text-zinc-500 uppercase">Production</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-8 border-t border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <span className="font-bold text-white">ARE YOU READY?</span>
          </div>
          
          <div className="flex items-center gap-8 text-sm text-zinc-500">
            <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms</Link>
            <Link href="#" className="hover:text-white transition-colors">Contact</Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
              <Github className="h-5 w-5 text-white/60" />
            </div>
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 hover:bg-white/10 transition-colors cursor-pointer">
              <Twitter className="h-5 w-5 text-white/60" />
            </div>
          </div>
        </div>
        <div className="text-center mt-12">
          <p className="text-xs text-zinc-600 font-mono">Build with intensity by the Are You Ready? Engineering Team.</p>
        </div>
      </footer>
    </div>
  );
}
