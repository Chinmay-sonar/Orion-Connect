import React, { useState, useRef } from 'react';
import { Camera, Upload, X, MapPin, Send, Sparkles, Image as ImageIcon, Bot, Info, Plus } from 'lucide-react';
import { Button, Card, Badge } from './ui';
import { analyzeImageWithAgent } from '../lib/agents';
import { motion, AnimatePresence } from 'motion/react';

interface ReportIssueProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (issueData: any) => void;
}

export default function ReportIssue({ isOpen, onClose, onSubmit }: ReportIssueProps) {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setImage(base64);
        setIsAnalyzing(true);
        try {
          const result = await analyzeImageWithAgent(base64);
          setAnalysis(result);
          if (result.category) {
            setTitle(`${result.category.replace('_', ' ')} Detected`);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleManualSubmit = () => {
    if (!image && !description) return;
    onSubmit({
      title: title || 'New Community Report',
      description: description || analysis?.description,
      category: analysis?.category || 'OTHER',
      imageUrl: image,
      severity: analysis?.severity || 'MEDIUM'
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-charcoal/20 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-4xl overflow-hidden rounded-[3rem] border border-black/[0.03] bg-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)]"
      >
        {/* Header */}
        <div className="flex h-24 items-center justify-between border-b border-black/[0.03] px-12">
          <div className="flex items-center gap-5">
            <h2 className="text-3xl font-serif text-charcoal">Report issue</h2>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-charcoal/40 hover:text-charcoal hover:bg-cream rounded-lg transition-all">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-12 overflow-y-auto max-h-[80vh]">
          {!image ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group cursor-pointer flex flex-col items-center justify-center h-[500px] rounded-[2.5rem] border-2 border-dashed border-black/[0.05] bg-cream hover:bg-cream/80 transition-all duration-700"
            >
              <div className="space-y-8 text-center flex flex-col items-center">
                <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center text-charcoal shadow-sm group-hover:scale-105 transition-transform duration-700">
                  <Camera className="h-8 w-8" />
                </div>
                <div className="space-y-3">
                  <p className="text-3xl font-serif text-charcoal">Capture evidence</p>
                  <p className="text-charcoal/40 max-w-sm mx-auto">Help us understand the situation with clear documentation.</p>
                </div>
                <div className="pt-4">
                  <Button variant="outline" className="rounded-lg h-12 px-8 border-black/10 text-charcoal pointer-events-none text-[13px] font-semibold">
                    Select files
                  </Button>
                </div>
              </div>
              <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5 space-y-6">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-black/[0.03] bg-cream">
                  <img src={image} className="h-full w-full object-cover" alt="Source" />
                  {isAnalyzing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-md">
                      <div className="w-10 h-10 rounded-xl bg-charcoal flex items-center justify-center animate-spin">
                        <Sparkles className="h-5 w-5 text-white" />
                      </div>
                      <p className="mt-4 text-[11px] font-bold text-charcoal uppercase tracking-widest animate-pulse">Analyzing...</p>
                    </div>
                  )}
                </div>
                <Button variant="secondary" size="md" onClick={() => { setImage(null); setAnalysis(null); }} className="w-full rounded-lg h-12 bg-cream text-charcoal/40 hover:text-charcoal text-[13px] font-semibold">
                  Replace evidence
                </Button>
              </div>

              <div className="lg:col-span-7 space-y-10">
                <AnimatePresence mode="wait">
                  {analysis ? (
                    <motion.div 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-8"
                    >
                      <div className="p-8 rounded-[2rem] bg-cream border border-black/[0.03] space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-charcoal flex items-center justify-center">
                            <Bot className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest">AI Insight</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           <span className="px-3 py-1 rounded-md bg-white text-[10px] font-bold uppercase tracking-widest text-sage-600">
                             {analysis.category}
                           </span>
                           <span className="px-3 py-1 rounded-md bg-white text-[10px] font-bold uppercase tracking-widest text-accent-clay">
                             {analysis.severity} Priority
                           </span>
                        </div>
                        <p className="text-lg font-serif text-charcoal leading-relaxed opacity-80">
                          {analysis.description}
                        </p>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest ml-1">Report Narrative</label>
                          <input 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="A concise title for the issue"
                            className="w-full h-12 px-6 rounded-lg bg-cream border border-black/[0.03] text-base text-charcoal outline-none focus:border-charcoal/20 transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest ml-1">Observations</label>
                          <textarea 
                            rows={4}
                            placeholder="Add your personal perspective..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-6 py-4 rounded-lg bg-cream border border-black/[0.03] text-base text-charcoal outline-none focus:border-charcoal/20 transition-all resize-none leading-relaxed"
                          />
                        </div>
                      </div>

                      <Button onClick={handleManualSubmit} className="w-full rounded-lg h-14 text-base bg-charcoal text-white hover:bg-charcoal/90 font-semibold" rightIcon={Send}>
                        Commit report
                      </Button>
                    </motion.div>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center p-12 text-center space-y-6">
                      <div className="w-16 h-16 rounded-2xl bg-cream flex items-center justify-center animate-pulse">
                        <Sparkles className="h-6 w-6 text-charcoal/20" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-2xl font-serif text-charcoal">Processing</p>
                        <p className="text-charcoal/40 max-w-xs mx-auto">Analyzing the environment within your documentation.</p>
                      </div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
