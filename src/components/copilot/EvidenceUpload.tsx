import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, X, CheckCircle2, Loader2, Play } from 'lucide-react';

interface EvidenceUploadProps {
  files: Array<{ type: 'image' | 'video', url: string }>;
  onUpload: (file: { type: 'image' | 'video', url: string }) => void;
  onRemove: (index: number) => void;
}

export const EvidenceUpload: React.FC<EvidenceUploadProps> = ({ files, onUpload, onRemove }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const type = file.type.startsWith('video') ? 'video' : 'image';
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        onUpload({ type, url: base64 });
        
        if (type === 'image') {
          setIsAnalyzing(true);
          try {
            const base64Data = base64.split(',')[1];
            const response = await fetch('/api/analyze-vision', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image: base64Data })
            });
            const analysis = await response.json();
            console.log('Vision Analysis:', analysis);
            // In a real app, we might update the parent state with this analysis
          } catch (error) {
            console.error('Vision analysis failed:', error);
          } finally {
            setIsAnalyzing(false);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-12 w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
        {/* Upload Trigger */}
        <motion.div
          whileHover={{ y: -5 }}
          onClick={() => fileInputRef.current?.click()}
          className="aspect-square rounded-full border-2 border-stone-200 border-dashed flex flex-col items-center justify-center cursor-pointer group transition-all duration-700 hover:border-stone-900"
        >
          <Camera className="w-8 h-8 text-stone-200 group-hover:text-stone-900 transition-colors duration-700" />
          <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-stone-300 mt-4 group-hover:text-stone-900 transition-colors duration-700">Add</span>
        </motion.div>

        {/* Uploaded Files */}
        <AnimatePresence>
          {files.map((file, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="aspect-square rounded-full relative overflow-hidden group border border-stone-100"
            >
              {file.type === 'video' ? (
                <video src={file.url} className="w-full h-full object-cover" />
              ) : (
                <img src={file.url} className="w-full h-full object-cover" alt="Evidence" />
              )}
              <button 
                onClick={(e) => { e.stopPropagation(); onRemove(i); }}
                className="absolute inset-0 bg-stone-900/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="pt-8 border-t border-stone-100">
        <p className="text-[10px] text-stone-400 font-bold uppercase tracking-[0.3em] leading-relaxed max-w-lg">
          Visual evidence is handled with privacy protocols. Sensitive details are redacted before processing.
        </p>
      </div>
    </div>
  );
};
