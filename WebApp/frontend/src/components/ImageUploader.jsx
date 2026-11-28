import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, Sparkles, FileCheck } from 'lucide-react';

export default function ImageUploader({ onAnalyze, isLoading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WebP).');
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyzeClick = () => {
    if (!selectedFile) return;
    onAnalyze(selectedFile);
  };

  return (
    <div className="flex flex-col items-center w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileChange(e.target.files[0])}
        className="hidden"
      />

      {/* Upload Zone / Preview Area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !previewUrl && fileInputRef.current?.click()}
        className={`relative w-72 h-72 sm:w-80 sm:h-80 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 transition-all overflow-hidden ${
          previewUrl
            ? 'border-primary/50 bg-base-100 shadow-xl'
            : isDragging
            ? 'border-primary bg-primary/10 scale-[1.02] cursor-pointer'
            : 'border-base-content/20 bg-base-100/50 hover:bg-base-100 hover:border-primary/40 cursor-pointer shadow-inner'
        }`}
      >
        {previewUrl ? (
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            <img
              src={previewUrl}
              alt="Uploaded character preview"
              className="max-w-full max-h-56 object-contain rounded-lg shadow-sm"
            />
            <div className="absolute top-1 right-1 flex gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); handleClear(); }}
                className="btn btn-circle btn-xs btn-error shadow-md"
                title="Remove photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-base-content/60 mt-2 truncate max-w-[240px]">
              {selectedFile?.name} ({(selectedFile?.size / 1024).toFixed(1)} KB)
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center p-6 select-none">
            <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
              <UploadCloud className="w-7 h-7" />
            </div>
            <p className="font-semibold text-sm text-base-content/90">
              Drag & Drop handwritten image
            </p>
            <p className="text-xs text-base-content/50 mt-1">
              or click to browse files
            </p>
            <span className="badge badge-sm badge-ghost text-[10px] mt-4 opacity-70">
              JPG, PNG, WebP supported
            </span>
          </div>
        )}
      </div>

      {/* Main Submit Action */}
      <button
        onClick={handleAnalyzeClick}
        disabled={isLoading || !selectedFile}
        className="btn btn-primary w-full max-w-sm mt-4 shadow-lg shadow-primary/20 gap-2 font-semibold text-base transition-all active:scale-[0.98]"
      >
        {isLoading ? (
          <>
            <span className="loading loading-spinner loading-sm"></span>
            Running 4 Vision Models...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Classify Uploaded Image
          </>
        )}
      </button>
    </div>
  );
}
