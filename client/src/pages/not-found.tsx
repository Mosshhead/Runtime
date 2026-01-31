import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <div className="flex-grow flex items-center justify-center">
        <div className="max-w-md mx-auto text-center px-4">
          <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-12 h-12 text-destructive" />
          </div>
          <h1 className="text-4xl font-bold mb-4 font-display">404 Error</h1>
          <p className="text-muted-foreground mb-8">
            The page or analysis you are looking for has been moved or deleted.
          </p>
          <Link href="/">
            <button className="px-8 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity">
              Return Home
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
