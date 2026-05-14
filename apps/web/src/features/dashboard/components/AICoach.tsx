"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, Brain, Lightbulb, TrendingUp } from "lucide-react";
import { Card, CardContent, Button } from "@repo/ui";
import { useState } from "react";

const TIPS = [
  {
    category: "Communication",
    text: "You used 14 filler words in your last mock. Try pausing for 1 second instead of saying 'um' or 'uh'.",
    action: "Practice Silence",
    impact: "+15% Clarity Score"
  },
  {
    category: "System Design",
    text: "You correctly identified sharding as a solution, but missed consistent hashing. Review how shards are rebalanced.",
    action: "Review Sharding",
    impact: "+8% Technical Depth"
  },
  {
    category: "DSA",
    text: "Your Big O analysis is improving! Try solving 2 problems today using Dynamic Programming to maintain momentum.",
    action: "Solve DP Problem",
    impact: "Streak Multiplier x1.2"
  }
];

export function AICoach() {
  const [index, setIndex] = useState(0);

  return (
    <Card className="border-primary/20 bg-primary/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Brain className="h-24 w-24 text-primary" />
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/80">AI Career Coach</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary">
                  {TIPS[index].category}
                </span>
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-emerald-400" /> {TIPS[index].impact}
                </span>
              </div>
              <p className="text-sm font-medium leading-relaxed text-foreground/90">
                &quot;{TIPS[index].text}&quot;
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <Button size="sm" className="h-8 px-4 rounded-lg gap-2 text-xs font-bold group/btn">
                {TIPS[index].action} <ArrowRight className="h-3 w-3 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
              <button 
                onClick={() => setIndex((i) => (i + 1) % TIPS.length)}
                className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
              >
                Next Tip
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </CardContent>

      {/* Decorative Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-white/5">
        <motion.div 
          className="h-full bg-primary"
          animate={{ width: `${((index + 1) / TIPS.length) * 100}%` }}
        />
      </div>
    </Card>
  );
}
