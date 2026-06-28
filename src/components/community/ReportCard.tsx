import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Clock, ShieldCheck, Users, ArrowRight, Activity, ThumbsUp, AtSign, CheckCircle2, Mic } from 'lucide-react';
import { Report } from './types';
import { db } from '../../lib/firebase';
import { updateDoc, doc, increment } from 'firebase/firestore';

export const ReportCard: React.FC<{ report: Report, onClick: () => void }> = ({ report, onClick }) => {
  const [isSupported, setIsSupported] = useState(false);
  const [supportCount, setSupportCount] = useState(report.supporters);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasVerified, setHasVerified] = useState(false);
  const [verifications, setVerifications] = useState(report.verificationCount);

  const handleSupport = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSupported) return; // Only allow one support per session for simplicity here
    
    setIsSupported(true);
    setSupportCount(prev => prev + 1);
    
    try {
      await updateDoc(doc(db, 'issues', report.id), {
        supporters: increment(1)
      });
    } catch (error) {
      console.error('Support failed:', error);
      setSupportCount(prev => prev - 1);
      setIsSupported(false);
    }
  };

  const handleVerify = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasVerified || isVerifying) return;
    setIsVerifying(true);
    try {
      const pts = parseInt(localStorage.getItem('civic_points') || '0');
      localStorage.setItem('civic_points', (pts + 5).toString());
      await updateDoc(doc(db, 'issues', report.id), {
        verificationCount: increment(1)
      });
      setVerifications(prev => prev + 1);
      setHasVerified(true);
    } catch (error) {
      console.error('Verify failed:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  const statusColors = {
    'Verified': 'bg-blue-500',
    'Under Review': 'bg-amber-500',
    'Assigned': 'bg-indigo-500',
    'Repair In Progress': 'bg-orange-500',
    'Quality Inspection': 'bg-purple-500',
    'Resolved': 'bg-emerald-500',
    'High Priority': 'bg-rose-500'
  };

  const priorityColors = {
    'Low': 'text-stone-400',
    'Medium': 'text-amber-500',
    'High': 'text-orange-500',
    'Critical': 'text-rose-500'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-white rounded-[2.5rem] overflow-hidden border border-stone-100 transition-all duration-700 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.06)] hover:-translate-y-1"
    >
      <div className="flex flex-col md:flex-row h-full">
        {/* Large Featured Photograph */}
        <div className="md:w-2/5 relative h-[300px] md:h-auto overflow-hidden">
          <img 
            src={report.image} 
            alt={report.title} 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 via-transparent to-transparent" />
          
          {/* Category Badge */}
          <div className="absolute top-6 left-6">
            <div className="px-4 py-2 rounded-full bg-white/20 backdrop-blur-xl border border-white/30">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-white">
                {report.category}
              </span>
            </div>
          </div>
          
          {/* Status Badge (Overlay) */}
          <div className="absolute top-6 right-6 flex flex-col gap-3 items-end">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-xl`}>
              <div className={`w-1.5 h-1.5 rounded-full ${statusColors[report.status]} animate-pulse`} />
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-stone-900">
                {report.status}
              </span>
            </div>
            {report.audioEvidence && (
              <div className="flex flex-col gap-3 items-end">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500 text-white shadow-lg"
                >
                  <Mic size={10} />
                  <span className="text-[7px] font-black uppercase tracking-widest">Voice Evidence</span>
                </motion.div>
                <audio 
                  src={report.audioEvidence} 
                  controls 
                  className="h-8 w-32 opacity-80 scale-75 origin-right" 
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-semibold text-stone-900 tracking-tight leading-tight">
                    {report.title}
                  </h3>
                  <div className={`px-3 py-1 rounded-full text-[7px] font-bold uppercase tracking-widest border border-current ${priorityColors[report.priority]}`}>
                    {report.priority} Priority
                  </div>
                  {report.tag && (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-stone-900 text-white shadow-[0_0_20px_rgba(0,0,0,0.2)] border border-white/10 group overflow-hidden relative"
                    >
                      <motion.div 
                        animate={{ x: [-100, 200] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent w-20"
                      />
                      <AtSign size={12} className="text-emerald-400" />
                      <span className="text-[9px] font-black uppercase tracking-[0.2em]">
                        Tagged: {report.tag}
                      </span>
                    </motion.div>
                  )}
                </div>
                <div className="flex items-center gap-4 text-stone-400">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={12} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">{report.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">{report.time}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#fdfcfb] border border-stone-100/50 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-3">
                <Activity size={12} className="text-stone-400" />
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-stone-400">AI Summary</span>
              </div>
              <p className="text-base text-stone-600 leading-relaxed font-semibold">
                "{report.aiSummary}"
                {report.tag && (
                  <span className="block mt-4 text-[10px] text-stone-400 italic">
                    Referenced Authority: <span className="text-stone-900 font-bold">@{report.tag}</span>
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-stone-50">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2.5 text-stone-400">
                <div className={`p-2 rounded-lg transition-colors ${hasVerified ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
                  <ShieldCheck size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-stone-900 leading-none">{verifications}</span>
                  <span className="text-[7px] font-bold uppercase tracking-widest leading-none mt-1">Verified</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-stone-400">
                <button 
                  onClick={handleSupport}
                  className={`p-2 rounded-lg transition-colors ${isSupported ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-600'}`}
                >
                  <ThumbsUp size={14} />
                </button>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-stone-900 leading-none">{supportCount}</span>
                  <span className="text-[7px] font-bold uppercase tracking-widest leading-none mt-1">Supports</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={handleVerify}
                disabled={hasVerified || isVerifying}
                className={`flex items-center gap-2 px-6 py-3.5 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] transition-all duration-500 border ${hasVerified ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-white text-stone-900 border-stone-100 hover:border-stone-900'}`}
              >
                {hasVerified ? <CheckCircle2 size={14} /> : <ShieldCheck size={14} />}
                {isVerifying ? '...' : hasVerified ? 'Verified' : 'Verify Issue'}
              </button>
              <button 
                onClick={onClick}
                className="flex items-center gap-3 px-8 py-3.5 rounded-full bg-stone-100 text-stone-900 text-[9px] font-bold uppercase tracking-[0.2em] transition-all duration-500 hover:gap-5 hover:bg-stone-200"
              >
                View
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
