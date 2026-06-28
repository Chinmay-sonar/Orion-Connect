import React from 'react';
import { Button } from './ui';
import { motion } from 'motion/react';
import { Navbar } from './common/Navbar';

interface LandingPageProps {
  onStartReporting: () => void;
  onNavigate: (page: any) => void;
}

export default function LandingPage({ onStartReporting, onNavigate }: LandingPageProps) {
  return (
    <div className='h-screen w-full relative bg-[url("https://i.postimg.cc/SxHXVc70/c5415aae-9fa0-4c39-ac1e-891f3d76132e.png")] bg-cover bg-center bg-no-repeat flex flex-col items-center selection:bg-sage-200 overflow-hidden font-sans'>
      {/* Hero Section */}
      <section className="relative z-10 flex-1 w-full flex flex-col items-center justify-start max-w-7xl mx-auto px-6 pt-24">
        {/* Upper Text Section (In the Clouds) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center gap-6"
        >
          <div className="flex flex-col items-center text-center">
            <h1 className="text-4xl md:text-[4.5rem] font-serif italic bg-gradient-to-b from-black to-stone-500 bg-clip-text text-transparent leading-[1.1] tracking-tight drop-shadow-sm">
              Build Better Community Together
            </h1>
          </div>

          <div className="max-w-3xl text-center">
            <p className="text-xl md:text-2xl leading-relaxed font-extralight text-black/50 drop-shadow-sm">
              The intelligent interface connecting citizens with city services.<br />
              Urban stewardship meeting instant coordination.
            </p>
          </div>
        </motion.div>

        {/* Lower Button Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="mt-16"
        >
          <Button 
            onClick={onStartReporting}
            variant="primary" 
            className="group relative overflow-hidden rounded-xl bg-black/40 backdrop-blur-2xl border border-white/20 text-white px-16 h-20 text-[16px] font-bold tracking-[0.5em] uppercase shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] transition-all duration-700 hover:bg-black/60 hover:border-white/40 active:scale-95"
          >
            {/* Premium Silver Shiny Effect */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-silver-sweep" />
            </div>
            
            {/* Subtle glow */}
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            
            <span className="relative z-10">Join Community</span>
          </Button>
        </motion.div>
      </section>
    </div>
  );
}
