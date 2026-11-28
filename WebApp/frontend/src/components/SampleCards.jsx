import React from 'react';
import { Zap, Play } from 'lucide-react';

const PRESET_SAMPLES = [
  { folder: '12', char: 'ক', name: 'Ka', type: 'Consonant' },
  { folder: '1',  char: 'অ', name: 'Shoro O', type: 'Vowel' },
  { folder: '2',  char: 'আ', name: 'Shoro Aa', type: 'Vowel' },
  { folder: '34', char: 'ব', name: 'Ba', type: 'Consonant' },
  { folder: '36', char: 'ম', name: 'Ma', type: 'Consonant' },
  { folder: '38', char: 'র', name: 'Ra', type: 'Consonant' },
];

export default function SampleCards({ samples, onSelectSample, isLoading }) {
  const displaySamples = samples && samples.length > 0 ? samples : PRESET_SAMPLES;

  return (
    <div className="w-full flex flex-col items-center">
      <div className="text-center mb-4">
        <h3 className="font-semibold text-sm text-base-content/80 flex items-center justify-center gap-1.5">
          <Zap className="w-4 h-4 text-warning fill-warning" />
          Instant 1-Click Test Cards
        </h3>
        <p className="text-xs text-base-content/50 mt-0.5">
          Click any character below to test all 3 models immediately
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 w-full max-w-xl">
        {displaySamples.map((s) => (
          <button
            key={s.folder}
            onClick={() => onSelectSample(s)}
            disabled={isLoading}
            className="group relative flex flex-col items-center p-3 rounded-2xl bg-base-100 hover:bg-base-200/80 border border-base-content/10 hover:border-primary/50 shadow-md hover:shadow-primary/10 transition-all hover:-translate-y-0.5 active:scale-95 text-center"
          >
            <div className="w-14 h-14 rounded-xl bg-base-200 group-hover:bg-primary/10 flex items-center justify-center mb-1.5 transition-colors overflow-hidden">
              {s.image_base64 ? (
                <img
                  src={s.image_base64}
                  alt={s.name}
                  className="w-11 h-11 object-contain rounded-lg p-0.5"
                />
              ) : (
                <span className="text-3xl font-bold bangla-font text-base-content group-hover:text-primary transition-colors">
                  {s.char}
                </span>
              )}
            </div>
            <span className="font-semibold text-xs text-base-content/90 truncate w-full">
              {s.name}
            </span>
            <span className="text-[10px] text-base-content/50 uppercase tracking-wider">
              {s.type}
            </span>
            <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-4 h-4 rounded-full bg-primary text-primary-content flex items-center justify-center text-[8px]">
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
