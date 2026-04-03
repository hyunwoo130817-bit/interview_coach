import React from "react";
import { Link } from "wouter";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground dark">
      <header className="border-b border-border/40 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg tracking-tight">
            면접 코치 <span className="text-muted-foreground font-mono text-xs ml-2 tracking-widest font-normal border border-border px-1.5 py-0.5 rounded opacity-50">EXAM.SIM</span>
          </Link>
          <nav className="flex items-center space-x-4">
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              대시보드
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto max-w-5xl px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-border/40 py-6 md:py-0">
        <div className="container mx-auto max-w-5xl px-4 flex flex-col md:flex-row items-center justify-between h-16 text-sm text-muted-foreground">
          <p>고교 입시 심층 면접 시뮬레이터</p>
          <p className="font-mono text-xs opacity-50 mt-4 md:mt-0">SYSTEM V.1.0</p>
        </div>
      </footer>
    </div>
  );
}
