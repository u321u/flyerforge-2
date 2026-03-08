import { GeneratedFlyer } from '../types';
import { Download, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

interface FlyerPreviewProps {
  flyer: GeneratedFlyer;
}

export function FlyerPreview({ flyer }: FlyerPreviewProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = flyer.imageUrl;
    link.download = `marketplace-flyer-${flyer.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-sm border border-zinc-200 hover:shadow-xl transition-all duration-300"
    >
      <div className="aspect-square overflow-hidden bg-zinc-100">
        <img
          src={flyer.imageUrl}
          alt="Generated Flyer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
      </div>
      
      <div className="p-4 flex items-center justify-between bg-white border-t border-zinc-100">
        <div className="flex flex-col">
          <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">Unique ID</span>
          <span className="text-sm font-medium text-zinc-600 truncate max-w-[120px]">{flyer.id}</span>
        </div>
        
        <button
          onClick={handleDownload}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
            downloaded 
              ? 'bg-emerald-100 text-emerald-700' 
              : 'bg-zinc-900 text-white hover:bg-zinc-800'
          }`}
        >
          {downloaded ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Download
            </>
          )}
        </button>
      </div>

      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-zinc-500 border border-zinc-200">
          MARKETPLACE READY
        </div>
      </div>
    </motion.div>
  );
}
