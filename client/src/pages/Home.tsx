import { useState } from "react";
import { Link, useLocation } from "wouter";
import { usePapers, useAnalyzePaper } from "@/hooks/use-papers";
import { Navbar } from "@/components/Navbar";
import { Loader } from "@/components/Loader";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, 
  BrainCircuit, 
  FileText, 
  Sparkles, 
  Trash2, 
  Calendar,
  Microscope
} from "lucide-react";
import { format } from "date-fns";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: papers, isLoading } = usePapers();
  const { mutate: analyze, isPending: isAnalyzing } = useAnalyzePaper();
  const [inputText, setInputText] = useState("");

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.length < 50) {
      toast({
        title: "Input too short",
        description: "Please enter at least 50 characters of text to analyze.",
        variant: "destructive"
      });
      return;
    }

    analyze({ text: inputText, title: "New Analysis " + new Date().toLocaleTimeString() }, {
      onSuccess: (data) => {
        toast({ title: "Analysis Complete", description: "Your paper has been processed." });
        setLocation(`/paper/${data.id}`);
      },
      onError: (err) => {
        toast({ 
          title: "Analysis Failed", 
          description: err.message, 
          variant: "destructive" 
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Effect */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <Navbar />

      <main className="container mx-auto px-4 py-12 md:py-20 relative z-10">
        
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-white/5 mb-6"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-muted-foreground">AI-Powered Research Assistant</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
          >
            Research <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Simpler.</span>
            <br />
            Faster.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground font-light mb-12 max-w-2xl mx-auto"
          >
            Paste your research paper abstract or full text below. 
            We'll extract key insights, methodologies, and visualize the concepts instantly.
          </motion.p>
          
          {/* Input Area */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-2xl p-2 max-w-2xl mx-auto"
          >
            <form onSubmit={handleAnalyze} className="relative">
              <textarea 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste research text here..."
                className="w-full h-32 md:h-40 bg-transparent border-none resize-none p-4 text-foreground placeholder:text-muted-foreground/50 focus:ring-0 focus:outline-none font-mono text-sm"
              />
              <div className="flex justify-between items-center px-4 pb-2 border-t border-white/5 pt-3">
                <span className="text-xs text-muted-foreground">
                  {inputText.length} chars
                </span>
                <button
                  type="submit"
                  disabled={isAnalyzing || !inputText.trim()}
                  className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40"
                >
                  {isAnalyzing ? (
                    <>Processing...</>
                  ) : (
                    <>
                      Analyze Now <Microscope className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
          
          {/* Subtle background text */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-full select-none pointer-events-none opacity-[0.03]">
             <span className="text-[12rem] font-bold font-display leading-none whitespace-nowrap text-glow">
               learning made easy
             </span>
          </div>
        </div>

        {/* Loading State Overlay */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center"
            >
              <div className="glass-card p-12 rounded-2xl border-primary/20">
                <Loader text="Deconstructing Concepts..." />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recent Analyses Grid */}
        <div className="max-w-6xl mx-auto mt-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <BrainCircuit className="text-primary" />
              Recent Analyses
            </h2>
            <span className="text-sm text-muted-foreground">{papers?.length || 0} papers processed</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 rounded-2xl bg-secondary/20 animate-pulse" />
              ))}
            </div>
          ) : papers?.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-3xl bg-secondary/5">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No analyses yet</h3>
              <p className="text-muted-foreground">Start by pasting a text above to create your first analysis.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {papers?.map((paper) => (
                <Link key={paper.id} href={`/paper/${paper.id}`}>
                  <motion.div 
                    whileHover={{ y: -5 }}
                    className="group relative bg-card rounded-2xl p-6 border border-white/5 hover:border-primary/30 transition-all cursor-pointer shadow-lg hover:shadow-xl hover:shadow-primary/5 h-full flex flex-col"
                  >
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="w-5 h-5 text-primary" />
                    </div>
                    
                    <div className="mb-4">
                      <span className="inline-block px-2 py-1 rounded-md bg-secondary text-xs text-muted-foreground font-mono mb-3">
                        {paper.keywords?.[0] || "Analysis"}
                      </span>
                      <h3 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">
                        {paper.title}
                      </h3>
                    </div>
                    
                    <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-grow">
                      {paper.summary}
                    </p>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground/50 font-mono mt-auto pt-4 border-t border-white/5">
                      <Calendar className="w-3 h-3" />
                      {paper.createdAt ? format(new Date(paper.createdAt), 'MMM d, yyyy') : 'Recently'}
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
