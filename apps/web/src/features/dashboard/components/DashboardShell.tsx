"use client";

import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background md:flex-row">
      <Sidebar />
      <div className="flex flex-1 flex-col sm:gap-4 sm:py-4 md:pl-64">
        <Topbar />
        <main className="flex-1 items-start p-4 sm:px-6 sm:py-0 md:gap-8 page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
