import { useState, useEffect } from 'react';
import { FlyerForm } from './components/FlyerForm';
import { FlyerPreview } from './components/FlyerPreview';
import { FlyerConfig, GeneratedFlyer } from './types';
import { generateFlyers } from './services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, Info, ShieldCheck, Zap, Archive, Key, AlertCircle, ExternalLink } from 'lucide-react';
import JSZip from 'jszip';

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [flyers, setFlyers] = useState<GeneratedFlyer[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [showQuotaError, setShowQuotaError] = useState(false);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(hasKey);
    } catch (e) {
      setHasApiKey(false);
    }
  };

  const handleConnectKey = async () => {
    await window.aistudio.openSelectKey();
    setHasApiKey(true);
    setShowQuotaError(false);
  };

  const handleGenerate = async (config: FlyerConfig) => {
    setIsGenerating(true);
    setShowQuotaError(false);
    setProgress({ current: 0, total: config.count });
    
    try {
      const results = await generateFlyers(config, (current, total) => {
        setProgress({ current, total });
      });
      
      const newFlyers: GeneratedFlyer[] = results.map((res, index) => ({
        id: Math.random().toString(36).substring(7),
        imageUrl: res.imageUrl,
        prompt: res.prompt,
        timestamp: Date.now() + index,
      }));
      setFlyers((prev) => [...newFlyers, ...prev]);
    } catch (error: any) {
      console.error('Generation failed:', error);
      if (error?.message?.includes('429') || error?.status === 429) {
        setShowQuotaError(true);
      } else {
        alert('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsGenerating(false);
      setProgress({ current: 0, total: 0 });
    }
  };

  const downloadAllAsZip = async () => {
    if (flyers.length === 0) return;
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder("marketplace-flyers");
      
      if (!folder) throw new Error("Could not create folder in ZIP");

      flyers.forEach((flyer, index) => {
        const base64Data = flyer.imageUrl.split(',')[1];
        folder.file(`flyer-${flyer.id}-${index + 1}.png`, base64Data, { base64: true });
      });

      const content = await zip.generateAsync({ type: "blob" });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `marketplace-flyers-batch-${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to create ZIP:", error);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <Zap className="text-white w-6 h-6 fill-current" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-900">FlyerForge</h1>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Marketplace Edition</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 sm:gap-8">
            <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-zinc-500">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Anti-Flag Tech
              </div>
            </div>
            <button 
              onClick={handleConnectKey}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                hasApiKey 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600 border-zinc-200'
              }`}
            >
              <Key className="w-3 h-3" />
              {hasApiKey ? 'Pro Mode Active' : 'Connect Pro Key'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid lg:grid-cols-[400px_1fr] gap-12 items-start">
          {/* Left Column: Form & Info */}
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Create Unique Listings</h2>
              <p className="text-zinc-500 leading-relaxed">
                Generate multiple unique flyers for the same product. Each flyer uses a different layout, style, and background to bypass Facebook's duplicate listing detection.
              </p>
            </div>

            <FlyerForm onGenerate={handleGenerate} isGenerating={isGenerating} />

            {showQuotaError && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 p-6 rounded-2xl border border-red-100 space-y-4"
              >
                <div className="flex items-center gap-2 text-red-800 font-bold">
                  <AlertCircle className="w-5 h-5" />
                  Quota Exhausted
                </div>
                <p className="text-sm text-red-700 leading-relaxed">
                  You've reached your Gemini API quota. This usually happens on the free tier when generating large batches. 
                </p>
                <button
                  onClick={handleConnectKey}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-sm transition-all"
                >
                  Upgrade to Paid Key
                </button>
              </motion.div>
            )}

            <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 space-y-4">
              <div className="flex items-center gap-2 text-emerald-800 font-bold">
                <Info className="w-5 h-5" />
                Why use FlyerForge?
              </div>
              <ul className="space-y-3 text-sm text-emerald-700 font-medium">
                <li className="flex gap-2">
                  <span className="text-emerald-400">•</span>
                  Avoid "Duplicate Listing" flags automatically.
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400">•</span>
                  Test different visual styles to see what sells.
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400">•</span>
                  Professional studio-quality results in seconds.
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-zinc-900">Generated Flyers</h3>
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-zinc-500">{flyers.length} total</span>
                {flyers.length > 0 && (
                  <button
                    onClick={downloadAllAsZip}
                    disabled={isZipping}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 disabled:opacity-50"
                  >
                    {isZipping ? (
                      <div className="w-3 h-3 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Archive className="w-3 h-3" />
                    )}
                    Download All (ZIP)
                  </button>
                )}
              </div>
            </div>

            {flyers.length === 0 && !isGenerating ? (
              <div className="h-[500px] border-2 border-dashed border-zinc-200 rounded-3xl flex flex-col items-center justify-center text-center p-8 space-y-4">
                <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
                  <LayoutGrid className="w-8 h-8 text-zinc-300" />
                </div>
                <div>
                  <p className="text-zinc-900 font-bold">No flyers generated yet</p>
                  <p className="text-zinc-500 text-sm max-w-xs">Fill out the form to start forging unique marketplace advertisements.</p>
                </div>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {isGenerating && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="aspect-square bg-white rounded-2xl border border-zinc-200 flex flex-col items-center justify-center p-8 text-center space-y-4 shadow-sm"
                    >
                      <div className="relative">
                        <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
                        <Zap className="absolute inset-0 m-auto w-5 h-5 text-emerald-600 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-zinc-900">Forging Batch...</p>
                        <p className="text-xs font-medium text-zinc-500">
                          Flyer {progress.current} of {progress.total}
                        </p>
                      </div>
                      <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
                        <motion.div 
                          className="bg-emerald-500 h-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${(progress.current / progress.total) * 100}%` }}
                        />
                      </div>
                    </motion.div>
                  )}
                  {flyers.map((flyer) => (
                    <FlyerPreview key={flyer.id} flyer={flyer} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
