import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Shield, Users } from 'lucide-react';
import { ReportingFlow } from './copilot/ReportingFlow';
import { Navbar } from './common/Navbar';

interface CopilotPageProps {
  onNavigate: (view: 'landing' | 'copilot' | 'community') => void;
}

export const CopilotPage: React.FC<CopilotPageProps> = ({ onNavigate }) => {
  return (
    <div className="relative min-h-screen bg-black flex flex-col selection:bg-stone-800">
      <Navbar 
        currentPage="copilot"
        onNavigate={onNavigate}
      />

      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-stone-900/20 rounded-full blur-[160px] opacity-40" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-stone-800/10 rounded-full blur-[160px] opacity-20" />
      </div>

      {/* Main Experience */}
      <main className="relative z-10 flex-1 flex flex-col pt-32">
        <ReportingFlow />
      </main>

      {/* Footer Meta */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-8 md:px-20 py-16 flex flex-col md:flex-row items-center justify-between gap-12">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 1 }}
          className="flex gap-16"
        >
          <div className="space-y-2">
            <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-white">City Activity</p>
            <div className="flex items-center gap-3">
              <Users className="w-3.5 h-3.5 text-stone-600" />
              <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Verified Community</p>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-white">City Network</p>
            <div className="flex items-center gap-3">
              <Shield className="w-3.5 h-3.5 text-stone-600" />
              <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Encrypted Submissions</p>
            </div>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 1.2 }}
          className="text-[9px] font-bold tracking-[0.6em] uppercase text-white"
        >
          Citizen Reporting Service
        </motion.div>
      </footer>

      {/* Subtle Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] mix-blend-screen bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]" />
    </div>
  );
};
