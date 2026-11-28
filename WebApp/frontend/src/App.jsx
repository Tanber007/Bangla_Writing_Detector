import React, { useState, useEffect } from 'react';
import { Sparkles, PenTool, Upload, Zap, Layers, AlertCircle, RefreshCw, Info } from 'lucide-react';
import Navbar from './components/Navbar';
import DrawingCanvas from './components/DrawingCanvas';
import ImageUploader from './components/ImageUploader';
import SampleCards from './components/SampleCards';
import ChampionCard from './components/ChampionCard';
import ModelGrid from './components/ModelGrid';
import AllClassesModal from './components/AllClassesModal';
import { checkHealth, fetchModels, fetchClasses, fetchSamples, predictImage } from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState('draw'); // 'draw', 'upload', 'samples'
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // System metadata
  const [health, setHealth] = useState(null);
  const [classes, setClasses] = useState({});
  const [samples, setSamples] = useState([]);
  const [isClassesModalOpen, setIsClassesModalOpen] = useState(false);

  useEffect(() => {
    initApp();

    // Auto-poll backend status every 2 seconds if models are still initializing
    const timer = setInterval(async () => {
      try {
        const h = await checkHealth();
        setHealth(h);
        if (h && h.status === 'healthy') {
          setClasses((prev) => {
            if (Object.keys(prev).length === 0) {
              fetchClasses().then((d) => setClasses(d.classes || {})).catch(() => {});
            }
            return prev;
          });
          setSamples((prev) => {
            if (prev.length === 0) {
              fetchSamples().then((d) => setSamples(d.samples || [])).catch(() => {});
            }
            return prev;
          });
        }
      } catch (e) {
        // backend still launching
      }
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  const initApp = async () => {
    try {
      const [healthData, classesData, samplesData] = await Promise.all([
        checkHealth(),
        fetchClasses().catch(() => ({ classes: {} })),
        fetchSamples().catch(() => ({ samples: [] }))
      ]);
      setHealth(healthData);
      setClasses(classesData.classes || {});
      setSamples(samplesData.samples || []);
    } catch (err) {
      console.warn('Initial data load error:', err);
    }
  };

  const handleClassify = async (imageInput) => {
    if (health?.status !== 'healthy') {
      setError('Neural models are still initializing in the backend (loading weights). Please wait until the top status indicator shows 4/4 Models Active.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await predictImage(imageInput);
      setResult(data);
      // Smooth scroll to results
      setTimeout(() => {
        const el = document.getElementById('results-section');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setError(err.message || 'Failed to classify image. Please verify backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSample = (sample) => {
    if (sample.image_base64) {
      handleClassify(sample.image_base64);
    } else {
      setError(`Sample image for ${sample.name} is not loaded yet.`);
    }
  };

  return (
    <div className="min-h-screen bg-base-300 flex flex-col">
      {/* Top Navigation */}
      <Navbar
        health={health}
        onOpenClassesModal={() => setIsClassesModalOpen(true)}
      />

      {/* Main Single Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Hero & Input Card */}
        <section className="bg-base-200/90 rounded-3xl p-6 sm:p-10 border border-base-content/10 shadow-xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Multi-Model AI Handwriting Classifier</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-base-content tracking-tight">
              Bengali Handwritten Character Recognition
            </h1>
            <p className="text-sm text-base-content/70 mt-2">
              Draw or upload any handwritten letter. All 4 vision models will analyze it in parallel, compare predictions, and compute the champion ensemble decision.
            </p>
          </div>

          {/* Input Mode Selector Tabs */}
          <div className="flex justify-center mb-8">
            <div className="bg-base-300 p-1.5 rounded-2xl flex gap-1 shadow-inner max-w-md w-full">
              <button
                onClick={() => setActiveTab('draw')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'draw'
                    ? 'bg-primary text-primary-content shadow-md'
                    : 'text-base-content/70 hover:text-base-content'
                }`}
              >
                <PenTool className="w-4 h-4" />
                Draw on Canvas
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'upload'
                    ? 'bg-primary text-primary-content shadow-md'
                    : 'text-base-content/70 hover:text-base-content'
                }`}
              >
                <Upload className="w-4 h-4" />
                Upload Photo
              </button>
              <button
                onClick={() => setActiveTab('samples')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'samples'
                    ? 'bg-primary text-primary-content shadow-md'
                    : 'text-base-content/70 hover:text-base-content'
                }`}
              >
                <Zap className="w-4 h-4" />
                1-Click Samples
              </button>
            </div>
          </div>

          {/* Active Input Tool */}
          <div className="flex justify-center">
            {activeTab === 'draw' && (
              <DrawingCanvas onAnalyze={handleClassify} isLoading={isLoading} />
            )}
            {activeTab === 'upload' && (
              <ImageUploader onAnalyze={handleClassify} isLoading={isLoading} />
            )}
            {activeTab === 'samples' && (
              <SampleCards
                samples={samples}
                onSelectSample={handleSelectSample}
                isLoading={isLoading}
              />
            )}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="max-w-xl mx-auto mt-6 alert alert-error shadow-lg rounded-2xl text-xs sm:text-sm flex items-start">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Inference Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}
        </section>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="bg-base-200/60 rounded-3xl p-8 border border-base-content/10 flex flex-col items-center justify-center py-16 space-y-4">
            <span className="loading loading-bars loading-lg text-primary"></span>
            <p className="font-semibold text-base text-base-content">
              Evaluating Across 4 Deep Vision Models...
            </p>
            <p className="text-xs text-base-content/60 max-w-sm text-center">
              Running VGG-16 (BN), DenseNet-121, MobileNetV3-Large, and ResNet-34 in parallel with Softmax consensus voting.
            </p>
          </div>
        )}

        {/* Results Section */}
        {result && (
          <div id="results-section" className="space-y-8 animate-fade-in">
            {/* 1. Champion Consensus Hero Card */}
            <ChampionCard result={result} />

            {/* 2. Individual Model Comparison Grid */}
            <ModelGrid
              models={result.models}
              championChar={result.champion?.char}
            />
          </div>
        )}

        {/* Educational Architecture Info Footer */}
        <section className="bg-base-200/50 rounded-2xl p-6 border border-base-content/10 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs text-base-content/70">
          <div>
            <p className="font-bold text-base-content mb-1">⚡ VGG-16 (BN)</p>
            <p>Deep stacked 3x3 convolutions with batch normalization. Benchmark leader at 98.27% accuracy.</p>
          </div>
          <div>
            <p className="font-bold text-base-content mb-1">🔬 DenseNet-121</p>
            <p>Direct feature reuse concatenating layers to preserve subtle handwriting stroke nuances (95.15%).</p>
          </div>
          <div>
            <p className="font-bold text-base-content mb-1">📱 MobileNetV3-Large</p>
            <p>Depthwise separable convolutions optimized for high throughput and sub-15ms edge inference (94.71%).</p>
          </div>
          <div>
            <p className="font-bold text-base-content mb-1">🧬 ResNet-34</p>
            <p>Residual skip connections mitigating vanishing gradients across deep handwriting patterns (94.47%).</p>
          </div>
        </section>
      </main>

      {/* 50 Classes Catalog Modal */}
      <AllClassesModal
        isOpen={isClassesModalOpen}
        onClose={() => setIsClassesModalOpen(false)}
        classes={classes}
      />

      {/* Footer */}
      <footer className="bg-base-200 border-t border-base-content/10 py-6 text-center text-xs text-base-content/60">
        <p>BanglaLekha AI — Multi-Model Vision Suite • Trained on 50 Handwritten Bengali Classes</p>
      </footer>
    </div>
  );
}
