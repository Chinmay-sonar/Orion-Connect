import React from 'react';
import { motion } from 'motion/react';
import { User } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: any) => void;
  onOpenProfile?: () => void;
  onStartReporting?: () => void;
  userPhotoUrl?: string;
}

export const Navbar = ({ currentPage, onNavigate, onOpenProfile, onStartReporting, userPhotoUrl }: NavbarProps) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-[100] px-12 py-3 flex items-center justify-between pointer-events-none">
      <div className="pointer-events-auto flex items-center" onClick={() => onNavigate('landing')}>
        <img 
          src="https://i.postimg.cc/SQ8rBFyD/a919b171-ffc4-423a-891c-014d891fa36c.png" 
          alt="Logo" 
          className="h-32 w-auto cursor-pointer"
        />
      </div>

      <nav 
        className="pointer-events-auto bg-black rounded-full flex items-center gap-10 px-12 py-3 shadow-2xl border border-white/10"
        style={{ paddingTop: '14px', marginLeft: '-16px', marginTop: '-36px' }}
      >
        {['HOME', 'COPILOT', 'COMMUNITY', 'GAMIFY', 'MAPS'].map((label) => {
          const pageValue = label === 'HOME' ? 'landing' : label.toLowerCase().replace('-', '');
          const isActive = currentPage === pageValue;
          
          return (
            <button 
              key={label} 
              onClick={() => onNavigate(pageValue as any)}
              className={`text-[11px] font-bold tracking-[0.2em] transition-colors ${
                isActive ? 'text-white underline underline-offset-8' : 'text-white/70 hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      <div className="pointer-events-auto flex items-center gap-6" style={{ marginTop: '-31px' }}>
        {onOpenProfile && (
          <button 
            onClick={onOpenProfile}
            className="group relative"
          >
            <div className="w-14 h-14 bg-white border-2 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_0_rgba(0,0,0,1)] group-hover:translate-x-1 group-hover:translate-y-1 group-hover:shadow-none transition-all">
              <img 
                src={userPhotoUrl || "https://i.postimg.cc/XNzC1jrW/past-forward-1990s.png"} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            </div>
          </button>
        )}
        
        {onStartReporting && (
          <button 
            onClick={onStartReporting}
            className="hidden sm:block px-10 h-[46px] bg-black text-white rounded-full text-[13px] font-bold shadow-xl hover:bg-black/90 transition-all"
          >
            Get started
          </button>
        )}
      </div>
    </header>
  );
};
