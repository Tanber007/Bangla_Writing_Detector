import React, { useRef, useState, useEffect } from 'react';
import { Eraser, RotateCcw, Trash2, Sparkles, Paintbrush, Circle } from 'lucide-react';

export default function DrawingCanvas({ onAnalyze, isLoading }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(16);
  const [isEraser, setIsEraser] = useState(false);
  const [history, setHistory] = useState([]);
  const [hasDrawn, setHasDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Fill with clean white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveState();
  }, []);

  const saveState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory(prev => [...prev.slice(-15), imageData]); // Keep up to 15 undo steps
  };

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e) => {
    if (e.type === 'touchstart') e.preventDefault();
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#FFFFFF' : '#1A1A1A';
    ctx.lineWidth = brushSize;
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    if (e.type === 'touchmove') e.preventDefault();
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveState();
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHistory([]);
    setHasDrawn(false);
    saveState();
  };

  const handleUndo = () => {
    if (history.length <= 1) {
      handleClear();
      return;
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const newHistory = history.slice(0, -1);
    const prevState = newHistory[newHistory.length - 1];
    ctx.putImageData(prevState, 0, 0);
    setHistory(newHistory);
  };

  const handleAnalyzeClick = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base64Image = canvas.toDataURL('image/png');
    onAnalyze(base64Image);
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Canvas Frame */}
      <div className="relative p-2 bg-base-100 rounded-2xl shadow-xl border border-base-content/10 group">
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-72 h-72 sm:w-80 sm:h-80 bg-white rounded-xl touch-none cursor-crosshair border border-base-content/5 shadow-inner"
        />

        {/* Empty state hint */}
        {!hasDrawn && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-base-content/30 select-none">
            <Paintbrush className="w-8 h-8 mb-2 animate-bounce" />
            <p className="text-sm font-medium">Draw any Bangla letter here</p>
            <p className="text-xs text-base-content/20 mt-0.5">(e.g. ক, খ, অ, আ, র)</p>
          </div>
        )}
      </div>

      {/* Canvas Toolbars */}
      <div className="w-full max-w-sm mt-4 flex items-center justify-between gap-2 bg-base-200/90 p-2 rounded-xl border border-base-content/10">
        {/* Brush Size Selector */}
        <div className="flex items-center gap-1 bg-base-300/80 p-1 rounded-lg">
          {[10, 16, 24].map((size) => (
            <button
              key={size}
              onClick={() => { setBrushSize(size); setIsEraser(false); }}
              className={`p-1.5 rounded-md transition-all ${
                brushSize === size && !isEraser
                  ? 'bg-primary text-primary-content shadow-sm'
                  : 'text-base-content/60 hover:text-base-content'
              }`}
              title={`Brush size ${size}px`}
            >
              <Circle className="fill-current" style={{ width: size === 10 ? 10 : size === 16 ? 14 : 18, height: size === 10 ? 10 : size === 16 ? 14 : 18 }} />
            </button>
          ))}
        </div>

        {/* Eraser & Undo */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsEraser(!isEraser)}
            className={`btn btn-sm btn-square ${isEraser ? 'btn-primary' : 'btn-ghost'}`}
            title="Eraser tool"
          >
            <Eraser className="w-4 h-4" />
          </button>
          <button
            onClick={handleUndo}
            disabled={history.length <= 1}
            className="btn btn-sm btn-square btn-ghost disabled:opacity-30"
            title="Undo stroke"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleClear}
            className="btn btn-sm btn-square btn-ghost text-error"
            title="Clear canvas"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Submit Action */}
      <button
        onClick={handleAnalyzeClick}
        disabled={isLoading || !hasDrawn}
        className="btn btn-primary w-full max-w-sm mt-4 shadow-lg shadow-primary/20 gap-2 font-semibold text-base transition-all active:scale-[0.98]"
      >
        {isLoading ? (
          <>
            <span className="loading loading-spinner loading-sm"></span>
            Running 3 Vision Models...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Classify Handwritten Character
          </>
        )}
      </button>
    </div>
  );
}
