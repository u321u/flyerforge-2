import React, { useState } from 'react';
import { FlyerConfig } from '../types';
import { Sparkles, Loader2, Plus, Minus } from 'lucide-react';

interface FlyerFormProps {
  onGenerate: (config: FlyerConfig) => void;
  isGenerating: boolean;
}

export function FlyerForm({ onGenerate, isGenerating }: FlyerFormProps) {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [count, setCount] = useState(3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({ productName, price, description, count });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-2xl shadow-sm border border-zinc-200">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-1">Product Name</label>
          <input
            type="text"
            required
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="e.g. iPhone 15 Pro Max"
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-1">Price</label>
          <input
            type="text"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. $999"
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-1">Description / Selling Points</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Brand new, unlocked, includes original box and accessories."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2 text-center">Number of Unique Flyers</label>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setCount(Math.max(1, count - 1))}
              className="p-2 rounded-full hover:bg-zinc-100 border border-zinc-200 transition-colors"
            >
              <Minus className="w-5 h-5" />
            </button>
            <span className="text-2xl font-bold w-8 text-center">{count}</span>
            <button
              type="button"
              onClick={() => setCount(Math.min(20, count + 1))}
              className="p-2 rounded-full hover:bg-zinc-100 border border-zinc-200 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-zinc-500 text-center mt-2">Max 20 per batch</p>
          <p className="text-[10px] text-zinc-400 text-center mt-1 italic">Note: Batches of 3-5 are recommended for the Free Tier to avoid rate limits.</p>
        </div>
      </div>

      <button
        type="submit"
        disabled={isGenerating || !productName || !price}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Forging Flyers...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate Unique Flyers
          </>
        )}
      </button>
    </form>
  );
}
