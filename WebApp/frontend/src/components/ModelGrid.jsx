import React from 'react';
import { Layers, Cpu, Zap, CheckCircle2, XCircle, ArrowUpRight } from 'lucide-react';

const ARCH_CONFIGS = {
  vgg16_bn: {
    accent: 'border-blue-500/30 hover:border-blue-500',
    badge: 'badge-info',
    gradient: 'from-blue-500/10 to-transparent',
    icon: '⚡',
    title: 'VGG-16 (BN)',
    tag: 'Lead Anchor'
  },
  densenet121: {
    accent: 'border-emerald-500/30 hover:border-emerald-500',
    badge: 'badge-success',
    gradient: 'from-emerald-500/10 to-transparent',
    icon: '🔬',
    title: 'DenseNet-121',
    tag: 'Dense Features'
  },
  mobilenetv3_large_100: {
    accent: 'border-amber-500/30 hover:border-amber-500',
    badge: 'badge-warning',
    gradient: 'from-amber-500/10 to-transparent',
    icon: '📱',
    title: 'MobileNetV3',
    tag: 'Edge Speed'
  },
  resnet34: {
    accent: 'border-purple-500/30 hover:border-purple-500',
    badge: 'badge-secondary',
    gradient: 'from-purple-500/10 to-transparent',
    icon: '🧬',
    title: 'ResNet-34',
    tag: 'Residual Skips'
  }
};

export default function ModelGrid({ models, championChar }) {
  if (!models || Object.keys(models).length === 0) return null;

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-base-content flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            Individual Model Breakdown & Comparison
          </h3>
          <p className="text-xs text-base-content/60">
            Real-time inference outputs across all 4 vision architectures
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(models).map(([key, m]) => {
          const cfg = ARCH_CONFIGS[key] || {
            accent: 'border-base-content/20',
            badge: 'badge-ghost',
            gradient: 'from-base-content/5 to-transparent',
            icon: '🧠',
            title: m.display_name || key,
            tag: 'Vision Backbone'
          };

          const agreesWithChamp = m.top_1?.char === championChar;

          return (
            <div
              key={key}
              className={`bg-base-100 rounded-2xl p-5 border shadow-lg transition-all duration-200 hover:-translate-y-1 relative overflow-hidden ${cfg.accent}`}
            >
              {/* Subtle gradient banner */}
              <div className={`absolute top-0 left-0 right-0 h-16 bg-gradient-to-b ${cfg.gradient} pointer-events-none`}></div>

              {/* Card Header */}
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">{cfg.icon}</span>
                  <div>
                    <h4 className="font-bold text-sm text-base-content truncate">
                      {cfg.title}
                    </h4>
                    <span className="text-[10px] text-base-content/50 uppercase tracking-wider">
                      {cfg.tag}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`badge ${cfg.badge} badge-sm font-mono text-[10px]`}>
                    {m.val_acc}% val
                  </span>
                  <span className="text-[10px] text-base-content/50 font-mono mt-0.5">
                    {m.latency_ms}ms
                  </span>
                </div>
              </div>

              {/* Top-1 Prediction Spotlight */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-base-200/70 border border-base-content/5 my-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl font-bold bangla-font text-primary drop-shadow-sm select-none">
                    {m.top_1?.char}
                  </span>
                  <div>
                    <p className="font-bold text-sm text-base-content">
                      {m.top_1?.name}
                    </p>
                    <span className="text-[11px] text-base-content/60">
                      {m.top_1?.type}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black font-mono text-primary">
                    {m.top_1?.confidence?.toFixed(1)}%
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-medium justify-end">
                    {agreesWithChamp ? (
                      <span className="text-success flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Agrees
                      </span>
                    ) : (
                      <span className="text-warning flex items-center gap-0.5">
                        <XCircle className="w-3 h-3" /> Alternate
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Top-3 Candidates Probability Bars */}
              <div className="space-y-2 pt-1">
                <span className="text-[10px] font-semibold text-base-content/50 uppercase tracking-wider block">
                  Top Alternatives
                </span>
                {m.top_3?.map((alt, idx) => (
                  <div key={alt.folder} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-1.5 font-medium">
                        <span className="font-bold bangla-font text-sm">{alt.char}</span>
                        <span className="text-base-content/70 text-[11px]">{alt.name}</span>
                      </span>
                      <span className="font-mono text-base-content/60 text-[10px]">
                        {alt.confidence?.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-base-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${idx === 0 ? 'bg-primary' : 'bg-base-content/30'}`}
                        style={{ width: `${Math.min(alt.confidence, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
