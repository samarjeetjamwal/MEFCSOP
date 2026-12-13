import React, { useMemo, useState } from 'react';
import { Search, BookOpen, AlertCircle } from 'lucide-react';
import { GLOSSARY_CATEGORIES, GLOSSARY_ITEMS } from '../data/glossaryData';
import { GlossaryItem } from '../types';

export const GlossaryView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | GlossaryItem['category']>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return GLOSSARY_ITEMS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.term.toLowerCase().includes(q) ||
          item.simpleDefinition.toLowerCase().includes(q) ||
          item.relatableExample.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, search]);

  return (
    <div className="space-y-6">
      {/* Header & Search + Category Filter Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Financial Reporting Glossary &amp; Relatable Business Examples
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Every core term—Assets, Liabilities, Equity, Profit &amp; Loss, Fund Flow, Cash Flow,
              and Close Controls—explained in plain English with everyday business examples for
              beginners.
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search asset, GRNI, fund flow, EBITDA..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400"
            />
          </div>
        </div>

        {/* Interactive Category Segmented Filter */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Terms ({GLOSSARY_ITEMS.length})
          </button>
          {GLOSSARY_CATEGORIES.map((cat) => {
            const count = GLOSSARY_ITEMS.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Glossary Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">
            No glossary terms match &ldquo;{search}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
            }}
            className="text-xs font-semibold text-slate-900 hover:underline"
          >
            Show all {GLOSSARY_ITEMS.length} terms
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.whereItAppears}</span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900">{item.term}</h2>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {item.simpleDefinition}
                </p>

                {item.quickFormula && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-800">
                    Formula: {item.quickFormula}
                  </div>
                )}

                <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <BookOpen className="w-3.5 h-3.5 text-slate-700" />
                    <span>Relatable Everyday Business Example</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {item.relatableExample}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-600">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-800">Common Mistake: </span>
                  {item.commonMistake}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
