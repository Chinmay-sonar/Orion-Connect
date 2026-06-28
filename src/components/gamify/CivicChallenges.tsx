import React from 'react';
import { motion } from 'motion/react';

interface Challenge {
  id: string;
  title: string;
  description: string;
  points: number;
  progress: number;
  target: number;
  emoji: string;
  accentColor: string;
  accentBg: string;
  progressColor: string;
  targetPage: string;
  actionLabel: string;
}

interface CivicChallengesProps {
  reportCount: number;
  verificationCount: number;
  onAction: (page: any) => void;
}

export const CivicChallenges = ({ reportCount, verificationCount, onAction }: CivicChallengesProps) => {
  const CHALLENGES: Challenge[] = [
    {
      id: '1',
      title: 'Spot & fix road problems',
      description: 'Find and report 5 road hazards like potholes or broken paths to help keep everyone safe.',
      points: 450,
      progress: Math.min(reportCount, 5),
      target: 5,
      emoji: '🚧',
      accentColor: 'border-l-warm-coral',
      accentBg: 'bg-warm-coral-light/30',
      progressColor: 'bg-warm-coral',
      targetPage: 'copilot',
      actionLabel: 'Let\'s go'
    },
    {
      id: '2',
      title: 'Flag something urgent',
      description: 'Report 1 urgent problem in the city, like a water leak or safety hazard, to get it fixed quickly.',
      points: 800,
      progress: reportCount >= 1 ? 1 : 0,
      target: 1,
      emoji: '🚨',
      accentColor: 'border-l-warm-gold',
      accentBg: 'bg-warm-gold-light/40',
      progressColor: 'bg-warm-gold',
      targetPage: 'copilot',
      actionLabel: 'Report now'
    },
    {
      id: '3',
      title: 'Help verify others\' reports',
      description: 'Review and confirm 15 reports from fellow citizens to make sure they\'re accurate.',
      points: 600,
      progress: Math.min(verificationCount, 15),
      target: 15,
      emoji: '✅',
      accentColor: 'border-l-warm-sage',
      accentBg: 'bg-warm-sage-light/40',
      progressColor: 'bg-warm-sage',
      targetPage: 'community',
      actionLabel: 'Check reports'
    }
  ];

  return (
    <div className="space-y-8" style={{ fontFamily: '"DM Sans", "Inter", sans-serif' }}>
      {/* Section Header */}
      <div className="space-y-2">
        <p className="text-warm-brown-light text-sm tracking-wide">Things to do this month</p>
        <h2 
          className="text-3xl md:text-4xl text-warm-brown italic"
          style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
        >
          Your goals 🌿
        </h2>
        {/* Squiggly underline */}
        <svg width="100" height="10" viewBox="0 0 100 10" fill="none" className="mt-1">
          <path d="M2 5C8 2 14 8 20 5C26 2 32 8 38 5C44 2 50 8 56 5C62 2 68 8 74 5C80 2 86 8 92 5" stroke="#81B29A" strokeWidth="2.5" strokeLinecap="round" opacity="0.5"/>
        </svg>
      </div>

      {/* Goal Cards */}
      <div className="flex flex-col gap-5">
        {CHALLENGES.map((challenge, i) => {
          const percent = Math.round((challenge.progress / challenge.target) * 100);
          const isCompleted = challenge.progress >= challenge.target;

          return (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileHover={{ y: -3 }}
              className={`p-6 md:p-7 rounded-2xl bg-white/80 border border-warm-peach/40 border-l-4 ${challenge.accentColor} shadow-sm flex flex-col gap-5 transition-all duration-300`}
            >
              {/* Top: Emoji, Title, Description, Points */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-2xl ${challenge.accentBg} flex items-center justify-center shrink-0 text-2xl`}>
                    {challenge.emoji}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 
                        className="text-lg md:text-xl text-warm-brown font-semibold"
                      >
                        {challenge.title}
                      </h4>
                      {isCompleted && (
                        <span className="px-2.5 py-1 rounded-full bg-warm-sage-light text-warm-sage text-[11px] font-semibold">
                          Done! 🎉
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-warm-brown-light leading-relaxed max-w-xl">
                      {challenge.description}
                    </p>
                  </div>
                </div>

                {/* Points Pill */}
                <div className="shrink-0">
                  <div className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full ${challenge.accentBg} text-sm font-semibold text-warm-brown`}>
                    <span>+{challenge.points}</span>
                    <span className="text-warm-brown-light text-xs">points ⭐</span>
                  </div>
                </div>
              </div>

              {/* Bottom: Progress + CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-4 border-t border-warm-peach/30">
                {/* Progress */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between text-xs text-warm-brown-light">
                    <span>{challenge.progress} of {challenge.target} done</span>
                    <span className={isCompleted ? 'text-warm-sage font-semibold' : 'text-warm-brown-light'}>
                      {percent}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-warm-cream-deep rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${percent}%` }}
                      transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
                      className={`h-full rounded-full ${challenge.progressColor}`}
                      style={{ opacity: 0.75 }}
                    />
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => onAction(challenge.targetPage)}
                  className="px-6 py-3 rounded-full bg-warm-brown text-warm-cream hover:bg-warm-brown/85 transition-all duration-300 font-medium text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.97] cursor-pointer whitespace-nowrap"
                >
                  <span>{challenge.actionLabel}</span>
                  <span>→</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
