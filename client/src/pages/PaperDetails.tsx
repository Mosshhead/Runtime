import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { usePaper, useDeletePaper } from "@/hooks/use-papers";
import { Navbar } from "@/components/Navbar";
import { GraphView } from "@/components/GraphView";
import { Loader } from "@/components/Loader";
import { 
  ArrowLeft, 
  Trash2, 
  Share2, 
  Lightbulb, 
  Beaker, 
  FileText, 
  List
} from "lucide-react";
import { motion } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function PaperDetails() {
  const [, params] = useRoute("/paper/:id");
  const [, setLocation] = useLocation();
  const id = parseInt(params?.id || "0");
  const { data: paper, isLoading } = usePaper(id);
  const { mutate: deletePaper, isPending: isDeleting } = useDeletePaper();
  const [activeTab, setActiveTab] = useState<'insights' | 'source'>('insights');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader text="Loading Analysis..." />
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Analysis Not Found</h1>
        <button 
          onClick={() => setLocation("/")}
          className="text-primary hover:underline"
        >
          Return Home
        </button>
      </div>
    );
  }

  const handleDelete = () => {
    deletePaper(id, {
      onSuccess: () => setLocation("/")
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      <main className="container mx-auto px-4 pt-8">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </button>

          <div className="flex gap-2">
            <button className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-primary">
              <Share2 className="w-5 h-5" />
            </button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-5 h-5" />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this analysis?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently remove the analysis and graph data from our servers.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                    {isDeleting ? "Deleting..." : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Main Content Column */}
          <div className="lg:col-span-8 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap gap-2 mb-4">
                {paper.keywords?.map((keyword, i) => (
                  <span 
                    key={i}
                    className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold"
                  >
                    #{keyword}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight font-display">
                {paper.title}
              </h1>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-secondary/30 rounded-lg w-fit">
              <button
                onClick={() => setActiveTab('insights')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === 'insights' 
                    ? 'bg-card shadow text-primary' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Insights & Graph
              </button>
              <button
                onClick={() => setActiveTab('source')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === 'source' 
                    ? 'bg-card shadow text-primary' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Source Text
              </button>
            </div>

            {activeTab === 'insights' ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {/* Executive Summary */}
                <section className="glass-card p-6 md:p-8 rounded-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Lightbulb className="w-24 h-24 text-accent rotate-12" />
                  </div>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <List className="text-accent w-5 h-5" />
                    Executive Summary
                  </h3>
                  <p className="text-lg leading-relaxed text-muted-foreground/90">
                    {paper.summary}
                  </p>
                </section>

                {/* Methods & Conclusions Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  <section className="bg-card p-6 rounded-2xl border border-white/5">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-400">
                      <Beaker className="w-5 h-5" />
                      Key Methods
                    </h3>
                    <ul className="space-y-3">
                      {paper.methods?.map((method, i) => (
                        <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500/50 mt-2 flex-shrink-0" />
                          {method}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="bg-card p-6 rounded-2xl border border-white/5">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-green-400">
                      <Lightbulb className="w-5 h-5" />
                      Core Conclusions
                    </h3>
                    <ul className="space-y-3">
                      {paper.conclusions?.map((conc, i) => (
                        <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500/50 mt-2 flex-shrink-0" />
                          {conc}
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                {/* Graph Visualization */}
                <section>
                  <h3 className="text-xl font-bold mb-4">Topic Relationship Graph</h3>
                  <GraphView data={paper.graphData} />
                </section>

              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-card p-8 rounded-2xl border border-white/5 font-mono text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap max-h-[800px] overflow-y-auto"
              >
                {paper.originalContent}
              </motion.div>
            )}
          </div>

          {/* Sidebar - Stats / Info */}
          <div className="lg:col-span-4 space-y-6">
            <div className="sticky top-24 space-y-6">
              <div className="bg-secondary/20 p-6 rounded-2xl border border-white/5">
                <h4 className="font-bold text-lg mb-4">Paper Stats</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-white/5">
                    <span className="text-sm text-muted-foreground">Word Count</span>
                    <span className="font-mono">{paper.originalContent.split(' ').length}</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-white/5">
                    <span className="text-sm text-muted-foreground">Key Topics</span>
                    <span className="font-mono">{paper.keywords?.length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Complexity</span>
                    <span className="inline-flex items-center px-2 py-1 rounded bg-yellow-500/10 text-yellow-500 text-xs border border-yellow-500/20">
                      Advanced
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-primary/10 to-transparent p-6 rounded-2xl border border-primary/20">
                <h4 className="font-bold text-lg mb-2 text-primary">Need Clarification?</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  The AI can explain specific concepts in simpler terms.
                </p>
                <button className="w-full py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium text-sm transition-colors">
                  Ask AI Assistant
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
