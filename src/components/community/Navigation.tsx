import React from 'react';
import { Button } from '../ui';
import { motion } from 'motion/react';

import { useCivicData } from '../../hooks/useCivicData';

interface CommunityNavigationProps {
  onNavigate: (page: 'landing' | 'copilot' | 'community' | 'maps' | 'gamify') => void;
  activePage?: 'copilot' | 'community' | 'maps' | 'landing' | 'gamify';
}

export const CommunityNavigation: React.FC<CommunityNavigationProps> = ({ onNavigate, activePage = 'community' }) => {
  const { stats } = useCivicData();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-12 py-3 flex items-center justify-between pointer-events-none">
      <div className="pointer-events-auto flex items-center cursor-pointer" onClick={() => onNavigate('landing')}>
        <img 
          src="https://i.postimg.cc/SQ8rBFyD/a919b171-ffc4-423a-891c-014d891fa36c.png" 
          alt="Logo" 
          className="h-32 w-auto"
        />
      </div>

      <nav 
        className="pointer-events-auto bg-black rounded-full flex items-center gap-10 px-12 py-3 shadow-2xl border border-white/10"
        style={{ paddingTop: '14px', marginLeft: '-16px', marginTop: '-36px' }}
      >
        {['CO-PILOT', 'COMMUNITY', 'GAMIFY', 'MAPS'].map((label) => {
          const pageKey = label === 'CO-PILOT' ? 'copilot' : label.toLowerCase() as any;
          const isActive = activePage === pageKey;
          
          return (
            <button 
              key={label} 
              onClick={() => {
                if (label === 'CO-PILOT') onNavigate('copilot');
                if (label === 'COMMUNITY') onNavigate('community');
                if (label === 'GAMIFY') onNavigate('gamify');
                if (label === 'MAPS') onNavigate('maps');
              }}
              className={`text-[11px] font-bold tracking-[0.2em] transition-colors ${isActive ? 'text-white underline underline-offset-8 decoration-white/30' : 'text-white/70 hover:text-white'}`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      <div className="pointer-events-auto flex items-center gap-6">
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-bold text-stone-500 uppercase tracking-widest leading-none mb-1">Resonance</span>
          <span className="text-xl font-serif italic text-white leading-none">{(stats?.points || 0).toLocaleString()} U</span>
        </div>
        <Button 
          onClick={() => onNavigate('copilot')}
          className="bg-black text-white hover:bg-stone-900 px-8 h-12 rounded-full text-[10px] font-bold tracking-[0.3em] uppercase border border-white/10 shadow-2xl"
        >
          Get started
        </Button>
      </div>
    </header>
  );
};
