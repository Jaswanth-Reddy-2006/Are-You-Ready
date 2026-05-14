"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { Button, Card } from "@repo/ui";
import { Mic, MicOff, Video, VideoOff, PhoneOff, User, Activity, Pause, Play, WifiOff, Brain, Zap, GraduationCap, Briefcase, Sparkles, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { io, Socket } from "socket.io-client";
import { useInterviewStore } from "../store/useInterviewStore";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const PERSONALITY_META: Record<string, { name: string; style: string; icon: any; color: string; glow: string; secondary: string }> = {
  friendly_mentor: { name: "Dr. Priya", style: "Friendly Mentor", icon: GraduationCap, color: "text-emerald-400", glow: "bg-emerald-500/20", secondary: "emerald" },
  faang_interviewer: { name: "Alex", style: "FAANG Interviewer", icon: Zap, color: "text-violet-400", glow: "bg-violet-500/20", secondary: "violet" },
  startup_founder: { name: "Ravi", style: "Startup Founder", icon: Briefcase, color: "text-amber-400", glow: "bg-amber-500/20", secondary: "amber" },
  strict_technical: { name: "Prof. Kumar", style: "Strict Technical", icon: Brain, color: "text-red-400", glow: "bg-red-500/20", secondary: "red" },
  hr_recruiter: { name: "Meera", style: "HR Recruiter", icon: User, color: "text-blue-400", glow: "bg-blue-500/20", secondary: "blue" },
};

interface InterviewRoomProps {
  interviewType?: string;
  personality?: string;
}

/* ------------------------------------------------------------------ */
/*  Reactive Waveform Component                                        */
/* ------------------------------------------------------------------ */
function Waveform({ isSpeaking, color }: { isSpeaking: boolean; color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;
      
      const bars = 40;
      const barWidth = 4;
      const gap = 4;
      
      for (let i = 0; i < bars; i++) {
        const x = i * (barWidth + gap);
        let amplitude = isSpeaking ? Math.sin(phase + i * 0.2) * 40 + 20 : 5;
        if (isSpeaking) amplitude += Math.random() * 15;
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x, centerY - amplitude / 2, barWidth, amplitude, 2);
        ctx.fill();
      }

      phase += 0.15;
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isSpeaking, color]);

  return <canvas ref={canvasRef} width={320} height={100} className="w-full h-full" />;
}

/* ------------------------------------------------------------------ */
/*  Reactive Orb Component                                             */
/* ------------------------------------------------------------------ */
function NeuralOrb({ isSpeaking, meta }: { isSpeaking: boolean; meta: any }) {
  const colorHex = {
    "text-emerald-400": "#34d399",
    "text-violet-400": "#a78bfa",
    "text-amber-400": "#fbbf24",
    "text-red-400": "#f87171",
    "text-blue-400": "#60a5fa"
  }[meta.color as string] || "#ffffff";

  return (
    <div className="relative w-80 h-80 flex flex-col items-center justify-center">
      {/* Waveform Background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
        <Waveform isSpeaking={isSpeaking} color={colorHex} />
      </div>

      {/* Outer Layer 1 - Slow Pulse */}
      <motion.div
        animate={{
          scale: isSpeaking ? [1, 1.4, 1] : [1, 1.1, 1],
          rotate: [0, 180, 360],
          opacity: isSpeaking ? [0.2, 0.4, 0.2] : [0.1, 0.15, 0.1],
        }}
        transition={{ repeat: Infinity, duration: isSpeaking ? 2 : 10, ease: "linear" }}
        className={`absolute inset-0 rounded-full ${meta.glow} blur-3xl`}
      />
      
      {/* Layer 2 - Core Neural Core */}
      <motion.div
        animate={isSpeaking ? { scale: [1, 1.15, 1] } : { scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: isSpeaking ? 0.8 : 4, ease: "easeInOut" }}
        className="relative w-40 h-40 rounded-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-black border border-white/10 shadow-[0_0_50px_rgba(255,255,255,0.05)] flex items-center justify-center z-10 overflow-hidden"
      >
        <div className={`absolute inset-0 opacity-10 bg-${meta.secondary}-500`} />
        
        {/* Animated Icon */}
        <motion.div
          animate={isSpeaking ? { scale: [1, 1.2, 1], filter: ["brightness(1)", "brightness(1.5)", "brightness(1)"] } : {}}
          transition={{ repeat: Infinity, duration: 1 }}
        >
          <meta.icon className={`h-16 w-16 ${meta.color} relative z-20`} />
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  InterviewRoom Main                                                 */
/* ------------------------------------------------------------------ */
export function InterviewRoom({ interviewType = "System Design", personality = "faang_interviewer" }: InterviewRoomProps) {
  const store = useInterviewStore();
  const [elapsed, setElapsed] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [question, setQuestion] = useState("Preparing your interview…");
  const [qIndex, setQIndex] = useState(0);
  const [interim, setInterim] = useState("");
  const [socketError, setSocketError] = useState(false);
  const [micError, setMicError] = useState("");

  const socketRef = useRef<Socket | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const speech = useSpeechRecognition();
  const tts = useSpeechSynthesis();
  const meta = PERSONALITY_META[personality] || PERSONALITY_META.faang_interviewer;
  const PersonalityIcon = meta.icon;

  // Timer
  useEffect(() => {
    if (store.status !== "waiting" && store.status !== "completed" && !isPaused) {
      timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [store.status, isPaused]);

  const fmt = (s: number) => `${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: "smooth" }); }, [store.transcriptLog]);

  // Webcam
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (store.isVideoOn && typeof navigator !== "undefined" && navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(s => { stream = s; if (videoRef.current) videoRef.current.srcObject = stream; })
        .catch(() => {});
    }
    return () => { stream?.getTracks().forEach(t => t.stop()); };
  }, [store.isVideoOn]);

  // Socket
  useEffect(() => {
    const rid = `interview_${Date.now()}`;
    store.setRoomId(rid);
    const socket = io(`${API_URL}/interview`, { 
      transports: ["websocket"], 
      reconnection: true, 
      reconnectionAttempts: 10, 
      reconnectionDelay: 2000 
    });
    socketRef.current = socket;

    socket.on("connect", () => { 
      setSocketError(false); 
      socket.emit("join_interview", { roomId: rid, interviewType, personality }); 
    });
    socket.on("connect_error", () => setSocketError(true));
    socket.on("disconnect", () => setSocketError(true));
    socket.on("interview:state", (d: { state: string }) => store.setStatus(d.state as any));
    
    socket.on("ai:response", async (d: { text: string; isCompleted: boolean }) => {
      store.addTranscriptLine("interviewer", d.text);
      setQuestion(d.text);
      setQIndex(i => i + 1);
      if (d.isCompleted) { store.setStatus("completed"); speech.stopListening(); }
      
      store.setAiSpeaking(true);
      
      try {
        // High-Fidelity TTS Request
        const ttsRes = await fetch(`${API_URL.replace(':4000', ':8000')}/api/v1/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: d.text, personality })
        });

        if (ttsRes.status === 200) {
          const blob = await ttsRes.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.onended = () => {
            store.setAiSpeaking(false);
            socketRef.current?.emit("ai:speech_ended");
            URL.revokeObjectURL(url);
          };
          audio.play();
        } else {
          throw new Error("TTS endpoint returned non-200");
        }
      } catch (err) {
        // Fallback to browser TTS
        if (tts.hasSupport) {
          tts.speak(d.text, () => {
            store.setAiSpeaking(false);
            socketRef.current?.emit("ai:speech_ended");
          });
        } else {
          store.setAiSpeaking(false);
        }
      }
    });

    const t = setTimeout(() => socket.emit("transcript:update", { transcript: "start the interview", isFinal: true, interviewType }), 2500);
    return () => { clearTimeout(t); socket.disconnect(); };
  }, []);

  // Speech pipe
  useEffect(() => {
    if (speech.transcript) setInterim(speech.transcript);
    if (speech.isFinal && speech.transcript.trim().length > 0 && socketRef.current) {
      store.addTranscriptLine("candidate", speech.transcript);
      socketRef.current.emit("transcript:update", { transcript: speech.transcript, isFinal: true, interviewType });
      speech.resetTranscript();
      setInterim("");
    }
  }, [speech.transcript, speech.isFinal]);

  const handleMic = useCallback(() => {
    if (!speech.hasSupport) { setMicError("Use Chrome for speech recognition."); return; }
    if (store.isRecording) speech.stopListening(); else speech.startListening();
    store.toggleRecording();
    setMicError("");
  }, [store.isRecording, speech, store]);

  const handleEnd = () => { 
    speech.stopListening(); 
    tts.stop(); 
    store.setStatus("completed"); 
    socketRef.current?.disconnect(); 
    // Redirect to the new high-fidelity report page
    window.location.href = `/dashboard/reports/demo?type=${interviewType}&personality=${personality}`; 
  };

  const stColor: Record<string, string> = { 
    waiting: "text-yellow-400", 
    listening: "text-green-400", 
    analyzing: "text-blue-400", 
    responding: "text-purple-400", 
    completed: "text-red-400" 
  };

  return (
    <div className="h-screen w-full bg-[#030303] flex flex-col overflow-hidden select-none relative font-inter">
      {/* Cinematic Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Animated Background Blobs */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
          className={`absolute -top-1/4 -left-1/4 w-[1000px] h-[1000px] rounded-full opacity-[0.05] blur-[120px] ${meta.glow}`} 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            x: [0, -40, 0],
            y: [0, 60, 0]
          }}
          transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
          className="absolute -bottom-1/3 -right-1/4 w-[800px] h-[800px] rounded-full bg-primary/[0.03] blur-[120px]" 
        />
        
        {/* Speaking Overlay */}
        <AnimatePresence>
          {store.aiSpeaking && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 1 }} 
              className={`absolute inset-0 bg-gradient-to-t from-${meta.secondary}-500/5 to-transparent pointer-events-none`} 
            />
          )}
        </AnimatePresence>
      </div>

      {/* Socket error */}
      <AnimatePresence>
        {socketError && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="bg-destructive/10 border-b border-destructive/30 px-6 py-2 flex items-center gap-2 text-sm text-destructive shrink-0 z-50">
            <WifiOff className="h-4 w-4" /> Connection lost. Reconnecting…
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 glass-strong shrink-0 z-40">
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-xl bg-white/5 border border-white/10 ${meta.color}`}>
            <PersonalityIcon className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-white/90">{interviewType}</span>
              <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-muted-foreground uppercase tracking-widest">{meta.name}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className={`w-1.5 h-1.5 rounded-full ${stColor[store.status] ?? "bg-zinc-600"} animate-pulse`} />
              <span className={`text-[10px] font-mono uppercase tracking-widest ${stColor[store.status] ?? "text-muted-foreground"}`}>{store.status}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-muted-foreground">
             <Activity className="h-3.5 w-3.5 text-primary" />
             AI Readiness Engine: <span className="text-white font-mono">{store.confidenceScore}%</span>
          </div>
          <div className="flex items-center gap-2 text-sm font-mono bg-white/5 px-4 py-2 rounded-xl border border-white/10 shadow-inner">
            <span className="text-white/80">{fmt(elapsed)}</span>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex flex-col lg:flex-row p-6 gap-6 overflow-hidden relative z-30">
        {/* Primary View (AI) */}
        <div className="w-full lg:w-[65%] flex flex-col gap-6">
          <div className="relative flex-1 bg-zinc-950/40 rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl group">
            {/* Holographic Neural Orb */}
            <div className="absolute inset-0 flex items-center justify-center">
              <NeuralOrb isSpeaking={store.aiSpeaking} meta={meta} />
            </div>

            {/* Speaking Bars (Top Left) */}
            <AnimatePresence>
              {store.aiSpeaking && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="absolute top-8 left-8 flex items-center gap-3">
                   <div className="flex items-end gap-1 h-6">
                      {[...Array(5)].map((_, i) => (
                        <motion.div key={i} animate={{ height: [4, 20 + Math.random() * 10, 4] }} transition={{ repeat: Infinity, duration: 0.5 + i * 0.1 }} className={`w-1 rounded-full ${meta.glow.replace('bg-', 'bg-').replace('/20', '')}`} />
                      ))}
                   </div>
                   <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">AI Responding</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* AI Name Label */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center pointer-events-none">
              <motion.div animate={store.aiSpeaking ? { y: [-2, 2, -2] } : {}} transition={{ repeat: Infinity, duration: 2 }}>
                <h2 className="text-xl font-bold text-white tracking-tight">{meta.name}</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{meta.style}</p>
              </motion.div>
            </div>

            {/* AI Question Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full max-w-xl px-6 pointer-events-none"
            >
              <div className="glass-strong p-6 rounded-2xl border-white/10 shadow-2xl text-center relative overflow-hidden">
                 <div className={`absolute top-0 left-0 w-1 h-full ${meta.glow.replace('bg-', 'bg-').replace('/20', '')}`} />
                 <Sparkles className="h-4 w-4 text-primary absolute top-4 right-4 opacity-40" />
                 <p className="text-white/90 text-lg font-medium leading-relaxed drop-shadow-sm italic">
                    &quot;{question}&quot;
                 </p>
              </div>
            </motion.div>

            {/* Candidate PIP (Webcam) */}
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="absolute top-8 right-8 w-48 h-32 bg-zinc-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl group/pip"
            >
              {store.isVideoOn ? (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100 opacity-90 group-hover/pip:opacity-100 transition-opacity" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-800/40 backdrop-blur-md">
                   <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                      <User className="h-5 w-5 text-muted-foreground" />
                   </div>
                </div>
              )}
              <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/5">
                 <div className={`w-1.5 h-1.5 rounded-full ${store.isRecording ? "bg-red-500 animate-pulse" : "bg-zinc-500"}`} />
                 <span className="text-[9px] font-bold text-white/80 uppercase tracking-tighter">Candidate</span>
              </div>
            </motion.div>

            {/* Interim Transcript */}
            <AnimatePresence>
              {interim && store.isRecording && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: 20 }} 
                  className="absolute bottom-32 left-1/2 -translate-x-1/2 w-full max-w-lg"
                >
                  <div className="glass-subtle px-6 py-3 rounded-2xl border-white/5 text-center">
                    <p className="text-blue-200/60 text-sm italic font-medium leading-relaxed">
                      {interim}…
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Premium Control Bar */}
          <div className="h-24 glass rounded-[2rem] border-white/5 flex items-center justify-between px-10 shadow-2xl relative overflow-hidden group">
            <div className="flex items-center gap-4">
               <div className="flex flex-col items-center gap-1">
                 <Button 
                    variant={store.isRecording ? "destructive" : "outline"} 
                    size="icon" 
                    className={`rounded-full w-14 h-14 border-white/10 transition-all duration-300 ${store.isRecording ? "glow-primary shadow-[0_0_20px_rgba(255,50,50,0.3)]" : "hover:bg-white/5"}`} 
                    onClick={handleMic} 
                    disabled={store.status === "completed" || isPaused}
                  >
                    {store.isRecording ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                  </Button>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{store.isRecording ? "Mute" : "Speak"}</span>
               </div>
               
               <div className="flex flex-col items-center gap-1">
                 <Button 
                    variant={store.isVideoOn ? "outline" : "destructive"} 
                    size="icon" 
                    className="rounded-full w-14 h-14 border-white/10 hover:bg-white/5" 
                    onClick={store.toggleVideo}
                  >
                    {store.isVideoOn ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
                  </Button>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Video</span>
               </div>
            </div>

            {/* AI Heartbeat (Simulated Emotion) */}
            <div className="hidden sm:flex flex-col items-center gap-2">
               <motion.div 
                 animate={store.aiSpeaking ? { scale: [1, 1.2, 1], opacity: [0.3, 0.8, 0.3] } : {}}
                 transition={{ repeat: Infinity, duration: 1.5 }}
               >
                 <Heart className={`h-4 w-4 ${meta.color} opacity-40`} />
               </motion.div>
               <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Emotional Link</span>
            </div>

            <div className="flex items-center gap-4">
               <Button 
                 variant="outline" 
                 size="icon" 
                 className="rounded-full w-14 h-14 border-white/10 hover:bg-white/5" 
                 onClick={() => { setIsPaused(!isPaused); if (!isPaused) { speech.stopListening(); tts.stop(); } else if (store.isRecording) speech.startListening(); }} 
                 disabled={store.status === "completed"}
                >
                  {isPaused ? <Play className="h-6 w-6" /> : <Pause className="h-6 w-6" />}
                </Button>
                
               <Button 
                 variant="destructive" 
                 className="rounded-2xl px-8 h-14 font-bold tracking-tight shadow-lg shadow-red-500/10" 
                 onClick={handleEnd}
                >
                  <PhoneOff className="h-4 w-4 mr-2" /> End Interview
                </Button>
            </div>
          </div>
        </div>

        {/* Intelligence Panel (Right) */}
        <div className="w-full lg:w-[35%] flex flex-col gap-6">
          {/* Live Transcript Card */}
          <Card className="flex-[3] flex flex-col overflow-hidden p-0 border-white/5 bg-zinc-950/20 backdrop-blur-md rounded-[2rem]">
            <div className="px-6 py-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                 <h3 className="font-bold text-sm tracking-tight">Live Intelligence</h3>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground bg-white/5 px-2 py-1 rounded-md">{store.transcriptLog.length} nodes</span>
            </div>
            
            <div className="flex-1 p-6 overflow-auto space-y-6 text-sm scrollbar-hide">
              {store.transcriptLog.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                   <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
                      <WifiOff className="h-5 w-5 text-muted-foreground/40" />
                   </div>
                   <p className="text-xs text-muted-foreground/60 font-medium">Waiting for neural uplink connection to {meta.name}…</p>
                </div>
              )}
              {store.transcriptLog.map((e, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase tracking-[0.15em] ${e.role === "interviewer" ? meta.color : "text-blue-400"}`}>
                      {e.role === "interviewer" ? meta.name : "Candidate"}
                    </span>
                    <span className="text-[9px] text-muted-foreground font-mono opacity-40">T+{(i*2)+1}s</span>
                  </div>
                  <div className={`p-4 rounded-2xl border ${e.role === "interviewer" ? "bg-white/[0.03] border-white/5" : "bg-blue-500/5 border-blue-500/10"}`}>
                    <p className="text-white/80 leading-relaxed font-normal">{e.text}</p>
                  </div>
                </motion.div>
              ))}
              <div ref={scrollRef} />
            </div>
          </Card>

          {/* Readiness Metrics Card */}
          <Card className="flex-[1.5] p-6 border-white/5 bg-zinc-950/20 backdrop-blur-md rounded-[2rem] space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-muted-foreground uppercase tracking-widest">Real-time Readiness</h3>
              <Sparkles className="h-3.5 w-3.5 text-primary opacity-60" />
            </div>
            
            <div className="space-y-4">
               {/* Confidence */}
               <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                     <span className="text-white/60">Candidate Confidence</span>
                     <span className={meta.color}>{store.confidenceScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                     <motion.div 
                        className={`h-full bg-gradient-to-r from-${meta.secondary}-500/50 to-${meta.secondary}-400 rounded-full`}
                        animate={{ width: `${store.confidenceScore}%` }} 
                        transition={{ duration: 1, ease: "circOut" }} 
                      />
                  </div>
               </div>

               {/* Emotional Resonance (Simulated) */}
               <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                     <span className="text-white/60">AI Resonance</span>
                     <span className="text-blue-400">{store.aiSpeaking ? "92%" : "45%"}</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                     <motion.div 
                        className="h-full bg-gradient-to-r from-blue-600/50 to-blue-400 rounded-full"
                        animate={{ width: store.aiSpeaking ? "92%" : "45%" }} 
                        transition={{ duration: 2 }} 
                      />
                  </div>
               </div>
            </div>

            {/* Status Pills */}
            <div className="flex flex-wrap gap-2 pt-2">
               <AnimatePresence>
                  {store.status === "listening" && store.isRecording && (
                    <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="px-3 py-1.5 bg-green-500/10 text-green-400 text-[10px] rounded-lg border border-green-500/20 font-bold uppercase tracking-tighter">Neural Uplink Active</motion.span>
                  )}
                  {store.status === "analyzing" && (
                    <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="px-3 py-1.5 bg-blue-500/10 text-blue-400 text-[10px] rounded-lg border border-blue-500/20 font-bold uppercase tracking-tighter animate-pulse">Syncing Context…</motion.span>
                  )}
                  {store.aiSpeaking && (
                    <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`px-3 py-1.5 ${meta.glow} ${meta.color} text-[10px] rounded-lg border border-white/10 font-bold uppercase tracking-tighter`}>AI Responding</motion.span>
                  )}
               </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
