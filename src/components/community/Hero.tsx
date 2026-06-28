import React from 'react';
import { motion } from 'motion/react';
import { Eye, MapPin, Share2, User, Plus, Award, Navigation, ArrowRight } from 'lucide-react';

interface CommunityHeroProps {
  onOpenMap: () => void;
  onExploreReports: () => void;
  onReportIssue: () => void;
  onViewLeaderboard: () => void;
}

export const CommunityHero: React.FC<CommunityHeroProps> = ({ onOpenMap, onExploreReports, onReportIssue, onViewLeaderboard }) => {
  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
      {/* Background Cinematic Image - Vadodara Landmark */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://i.postimg.cc/kgJZRkVz/laxmi-vilas-palace-vadodara-gujarat-attr-about.webp" 
          alt="Laxmi Vilas Palace" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 max-w-5xl w-full px-6 text-center space-y-12 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tighter leading-tight drop-shadow-2xl">
            Together we improve <br /> our city.
          </h1>
          <p className="text-base md:text-lg text-white/40 font-light max-w-3xl mx-auto leading-relaxed">
            The intelligent interface connecting citizens with city services. <br />
            Explore verified reports, celebrate resolved issues, and shape the future of Vadodara.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-6 relative z-10"
        >
          <HeroAction 
            icon={<User size={20} />} 
            label="My Dashboard" 
            onClick={onExploreReports} 
            primary 
          />
          <HeroAction 
            icon={<Plus size={20} />} 
            label="Report Issue" 
            onClick={onReportIssue} 
          />
          <HeroAction 
            icon={<Award size={20} />} 
            label="Leaderboard" 
            onClick={onViewLeaderboard} 
          />
        </motion.div>
      </div>
    </section>
  );
};

const HeroAction = ({ icon, label, onClick, primary }: { icon: React.ReactNode, label: string, onClick: () => void, primary?: boolean }) => (
  <motion.button
    whileHover={{ y: -5, scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`
      flex items-center gap-4 px-8 py-5 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] transition-all duration-500
      ${primary 
        ? 'bg-stone-900 text-white shadow-2xl hover:bg-stone-800' 
        : 'bg-white/80 backdrop-blur-xl text-stone-900 border border-white/20 shadow-xl hover:bg-white'}
    `}
  >
    <div className={`p-2 rounded-lg ${primary ? 'bg-white/10' : 'bg-stone-100'}`}>
      {icon}
    </div>
    {label}
  </motion.button>
);
