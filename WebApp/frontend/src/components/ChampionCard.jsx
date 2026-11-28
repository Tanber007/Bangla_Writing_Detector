import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, CheckCircle2, AlertTriangle, ShieldCheck, Zap, Info, Eye } from 'lucide-react';

export default function ChampionCard({ result }) {
  if (!result || !result.champion) return null;

  const { champion, total_latency_ms, preprocessed_image } = result;
  const isUnanimous = champion.votes_count === champion.total_models;

  useEffect(() => {
    // Fire celebratory confetti on high-confidence unanimous decision
    if (isUnanimous && champion.confidence > 90) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [champion.char, isUnanimous, champion.confidence]);

  const getStatusBadge = () => {
    if (isUnanimous) {
      return (
        <span className="badge badge-success gap-1.5 py-3 px-3 text-xs font-semibold shadow-sm">
          <ShieldCheck className="w-4 h-4" />
          Unanimous Consensus ({champion.agreement_ratio} Models Agree)
        </span>
      );
    }
    if (champion.votes_count >= 3) {
      return (
        <span className="badge badge-info gap-1.5 py-3 px-3 text-xs font-semibold shadow-sm">
          <CheckCircle2 className="w-4 h-4" />
          Strong Majority ({champion.agreement_ratio} Models Agree)
        </span>
      );
    }
    return (
      <span className="badge badge-warning gap-1.5 py-3 px-3 text-xs font-semibold shadow-sm">
        <AlertTriangle className="w-4 h-4" />
        Weighted Consensus Decision
      </span>
    );
  };

  return (
    <div className="w-full bg-gradient-to-br from-base-100 via-base-100 to-base-200 rounded-3xl p-6 sm:p-8 border border-primary/20 shadow-2xl relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-base-content/10">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shadow-inner">
            <Trophy className="w-5 h-5 text-warning fill-warning" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-base-content flex items-center gap-2">
              Champion Consensus Decision
            </h2>
            <p className="text-xs text-base-content/60">
              Aggregated from all 4 Deep Vision Models • {total_latency_ms}ms total latency
            </p>
          </div>
        </div>
        <div>
          {getStatusBadge()}
        </div>
      </div>

      {/* Main Champion Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-6">
        {/* Left: Giant Calligraphy Glyph */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-base-200/50 rounded-2xl border border-base-content/5 relative group">
          <span className="text-8xl sm:text-9xl font-bold bangla-font text-primary drop-shadow-md transition-transform group-hover:scale-105 select-none">
            {champion.char}
          </span>
          <div className="mt-3 flex items-center gap-2">
            <span className="font-bold text-xl text-base-content">
              {champion.name}
            </span>
            <span className="badge badge-sm badge-outline text-xs">
              {champion.type}
            </span>
          </div>
          {champion.example && (
            <p className="text-xs text-base-content/60 mt-1">
              Example word: <span className="font-semibold bangla-font text-sm">{champion.example}</span>
            </p>
          )}
        </div>

        {/* Right: Confidence Breakdown & Top-5 Alternatives */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          {/* Main Confidence Meter */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-base-content/70 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-warning fill-warning" />
                Overall Champion Confidence
              </span>
              <span className="text-2xl font-black text-primary font-mono">
                {champion.confidence.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-base-300 h-3.5 rounded-full overflow-hidden p-0.5 border border-base-content/10 shadow-inner">
              <div
                className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-700 ease-out shadow-sm"
                style={{ width: `${Math.min(champion.confidence, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-base-content/60 mt-2">
              {champion.consensus_desc}
            </p>
          </div>

          {/* Top 5 Ranked Ensemble Candidates */}
          {champion.top_5 && champion.top_5.length > 1 && (
            <div className="pt-2">
              <span className="text-xs font-semibold text-base-content/60 uppercase tracking-wider block mb-2">
                Top Probable Candidates
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {champion.top_5.map((c, idx) => (
                  <div
                    key={c.folder}
                    className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                      idx === 0
                        ? 'bg-primary/10 border-primary/40 text-primary font-bold'
                        : 'bg-base-200/60 border-base-content/5 text-base-content/80'
                    }`}
                  >
                    <span className="text-2xl bangla-font mb-0.5">{c.char}</span>
                    <span className="text-[11px] truncate w-full">{c.name}</span>
                    <span className="text-[10px] opacity-70 font-mono">{c.confidence}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preprocessed AI Vision Inspection */}
          {preprocessed_image && (
            <div className="flex items-center gap-3 pt-2 text-xs text-base-content/60 bg-base-200/40 p-2.5 rounded-xl border border-base-content/5">
              <img
                src={preprocessed_image}
                alt="AI Normalized Preprocessed View"
                className="w-10 h-10 rounded-lg object-contain border border-base-content/20 bg-white shadow-sm"
              />
              <div>
                <p className="font-semibold text-base-content/80 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-primary" />
                  Preprocessed AI Vision Input
                </p>
                <p className="text-[11px] text-base-content/50">
                  Auto-centered bounding-box, aspect-ratio square padding, and 224x224 RGB normalization.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
