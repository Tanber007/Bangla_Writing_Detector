import React from 'react';
import { Sparkles, Cpu, BookOpen, Layers, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Navbar({ health, onOpenClassesModal }) {
  const isHealthy = health?.status === 'healthy';
  const activeCount = health?.active_models || 0;
  const totalCount = health?.total_expected || 4;

  return (
    <header className="bg-base-200/80 backdrop-blur-md border-b border-base-content/10 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white text-xl shadow-lg shadow-primary/20">
            ✍️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                BanglaLekha AI
              </span>
              <span className="badge badge-primary badge-sm font-semibold text-[10px] uppercase tracking-wider">
                Champion Ensemble
              </span>
            </div>
            <p className="text-xs text-base-content/60 hidden sm:block">
              Multi-Model Deep Vision Suite • 4 Neural Architectures • 50 Bangla Characters
            </p>
          </div>
        </div>

        {/* Status & Actions */}
        <div className="flex items-center gap-3">
          {/* Models Status Pill */}
          <div className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
            isHealthy 
              ? 'bg-success/10 border-success/30 text-success' 
              : 'bg-warning/10 border-warning/30 text-warning'
          }`}>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isHealthy ? 'bg-success' : 'bg-warning'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isHealthy ? 'bg-success' : 'bg-warning'}`}></span>
            </span>
            <Cpu className="w-3.5 h-3.5" />
            <span>{isHealthy ? `${activeCount}/${totalCount} Models Active` : 'Connecting...'}</span>
          </div>

          {/* Classes Catalog Button */}
          <button 
            onClick={onOpenClassesModal}
            className="btn btn-sm btn-ghost gap-1.5 text-xs font-medium"
            title="View all 50 Bangla characters"
          >
            <BookOpen className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline">50 Characters</span>
          </button>
        </div>
      </div>
    </header>
  );
}
