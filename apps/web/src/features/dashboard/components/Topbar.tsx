"use client";

import { Search, Bell, Menu, Command } from "lucide-react";
import { Input, Button } from "@repo/ui";

export function Topbar() {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-border/30 bg-background/60 backdrop-blur-xl px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Button variant="outline" size="icon" className="md:hidden rounded-lg">
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>

      <div className="relative ml-auto flex-1 md:grow-0">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search or jump to…"
          className="w-full rounded-xl bg-muted/30 border-border/30 pl-8 md:w-[280px] lg:w-[360px] focus:bg-muted/50 transition-colors"
        />
        <kbd className="absolute right-2.5 top-2 pointer-events-none hidden sm:inline-flex h-6 items-center gap-0.5 rounded-md border border-border/40 bg-muted/50 px-1.5 font-mono text-[10px] text-muted-foreground">
          <Command className="h-3 w-3" />K
        </kbd>
      </div>

      <Button variant="ghost" size="icon" className="rounded-full relative">
        <Bell className="h-5 w-5" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
        <span className="sr-only">Notifications</span>
      </Button>

      <Button variant="ghost" size="icon" className="rounded-full overflow-hidden border border-border/30 w-8 h-8">
        <div className="w-full h-full bg-gradient-to-br from-primary/30 to-violet-500/20 flex items-center justify-center font-semibold text-xs">
          SK
        </div>
        <span className="sr-only">Toggle user menu</span>
      </Button>
    </header>
  );
}
