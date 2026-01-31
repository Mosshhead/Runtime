import { Link, useLocation } from "wouter";
import { Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Search className="w-5 h-5 text-primary absolute transition-transform group-hover:scale-110" />
            <Sparkles className="w-3 h-3 text-accent absolute -top-1 -right-1 animate-pulse" />
          </div>
          <span className="font-display text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70 tracking-wide">
            RUNTIME
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/">
            <div className={cn(
              "text-sm font-medium transition-colors hover:text-primary cursor-pointer",
              location === "/" ? "text-primary" : "text-muted-foreground"
            )}>
              Dashboard
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 border border-white/5 text-xs text-muted-foreground font-mono">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            SYSTEM ONLINE
          </div>
        </div>
      </div>
    </nav>
  );
}
