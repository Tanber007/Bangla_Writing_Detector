import React, { useState } from 'react';
import { X, Search, BookOpen, Sparkles } from 'lucide-react';

export default function AllClassesModal({ isOpen, onClose, classes }) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');

  if (!isOpen) return null;

  const classList = Object.entries(classes || {}).map(([folder, meta]) => ({
    folder,
    ...meta
  }));

  const filtered = classList.filter((item) => {
    const matchesSearch =
      item.char?.includes(search) ||
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.folder?.includes(search) ||
      item.example?.includes(search);

    const matchesType = filterType === 'All' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-base-100 rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-base-content/10 overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-base-content/10 flex items-center justify-between bg-base-200/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-base-content">
                50 Bangla Characters Catalog
              </h3>
              <p className="text-xs text-base-content/60">
                Complete BanglaLekha-Isolated Alphabet Classes (Vowels, Consonants, Diacritics)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn btn-sm btn-circle btn-ghost"
            title="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-base-content/10 flex flex-wrap gap-2 items-center justify-between bg-base-100">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              type="text"
              placeholder="Search by letter or name (e.g. ক, Ka, Vowel)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-sm input-bordered w-full pl-9 rounded-xl"
            />
          </div>
          <div className="flex gap-1 bg-base-200 p-1 rounded-xl">
            {['All', 'Vowel', 'Consonant', 'Diacritic'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`btn btn-xs rounded-lg ${filterType === t ? 'btn-primary' : 'btn-ghost'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Classes Grid */}
        <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {filtered.map((item) => (
            <div
              key={item.folder}
              className="flex flex-col items-center p-3 rounded-2xl bg-base-200/60 border border-base-content/5 hover:border-primary/40 transition-all text-center"
            >
              <span className="text-3xl font-bold bangla-font text-primary mb-1">
                {item.char}
              </span>
              <span className="font-semibold text-xs text-base-content">
                {item.name}
              </span>
              <span className="text-[10px] text-base-content/50 uppercase mt-0.5">
                {item.type}
              </span>
              {item.example && (
                <span className="text-[11px] text-base-content/70 mt-1 font-mono bangla-font">
                  {item.example}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-base-content/10 bg-base-200/40 text-center text-xs text-base-content/60">
          Showing {filtered.length} of {classList.length} characters in dataset
        </div>
      </div>
    </div>
  );
}
