"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-[1000px] bg-card rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col md:flex-row">
        {/* Left Side - Animated Gradient & Branding */}
        <div className="w-full md:w-1/2 p-8 lg:p-12 bg-primary/5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="z-10"
          >
            <h1 className="text-3xl font-bold tracking-tight mb-2">Are You Ready?</h1>
            <p className="text-muted-foreground text-sm">
              The premier placement readiness platform for future engineers.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="z-10 mt-12 md:mt-0"
          >
            <div className="p-6 bg-background/50 backdrop-blur-md rounded-xl border border-border/50">
              <p className="text-sm font-medium leading-relaxed italic text-foreground/80">
                "This platform transformed my interview anxiety into absolute confidence. The AI mock interviews are game-changers."
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                  SK
                </div>
                <div>
                  <p className="text-xs font-semibold">Siddharth K.</p>
                  <p className="text-[10px] text-muted-foreground">Placed at Amazon</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col justify-center bg-card">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h2 className="text-2xl font-semibold mb-1">{title}</h2>
            <p className="text-sm text-muted-foreground mb-8">{subtitle}</p>
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
