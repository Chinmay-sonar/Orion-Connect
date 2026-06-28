import React from 'react';
import { motion } from 'motion/react';

const TIERS = [
  {
    category: 'Beginner',
    sub: 'Level 1',
    points: 600,
    vouchers: '₹500 voucher + Diary',
    gift: '📓 Diary',
    emoji: '🌱',
    bgColor: 'bg-warm-peach/40',
    borderColor: 'border-warm-coral/20',
    progressColor: 'bg-warm-coral/60',
  },
  {
    category: 'Helper',
    sub: 'Level 2',
    points: 1200,
    vouchers: '₹500 voucher + Bag',
    gift: '🎒 Bag',
    emoji: '🤝',
    bgColor: 'bg-warm-sage-light/50',
    borderColor: 'border-warm-sage/25',
    progressColor: 'bg-warm-sage/60',
  },
  {
    category: 'Regular',
    sub: 'Level 3',
    points: 1800,
    vouchers: '₹1000 voucher + Water Bottle',
    gift: '🧴 Water Bottle',
    emoji: '⭐',
    bgColor: 'bg-warm-blue-light/50',
    borderColor: 'border-warm-blue/20',
    progressColor: 'bg-warm-blue/60',
  },
  {
    category: 'Pro',
    sub: 'Level 4',
    points: 2400,
    vouchers: '₹1000 voucher + Jacket',
    gift: '🧥 Jacket',
    emoji: '🔥',
    bgColor: 'bg-warm-lavender-light/50',
    borderColor: 'border-warm-lavender/25',
    progressColor: 'bg-warm-lavender/60',
  },
  {
    category: 'Expert',
    sub: 'Level 5',
    points: 3000,
    vouchers: '₹1000 voucher + Laptop Bag',
    gift: '💼 Laptop Bag',
    emoji: '💎',
    bgColor: 'bg-warm-gold-light/60',
    borderColor: 'border-warm-gold/30',
    progressColor: 'bg-warm-gold/70',
  },
  {
    category: 'Champion',
    sub: 'Level 6',
    points: 3600,
    vouchers: 'Pixel Buds or ₹5000 voucher',
    gift: '🎧 Pixel Buds',
    emoji: '👑',
    bgColor: 'bg-warm-coral-light/50',
    borderColor: 'border-warm-coral/20',
    progressColor: 'bg-warm-coral/60',
  }
];

export const RewardMatrix = ({ points }: { points: number }) => {
  // Find current and next tier
  const currentTierIndex = TIERS.findIndex(t => points < t.points) - 1;
  const highestTierPoints = TIERS[TIERS.length - 1].points;
  const isMaxTier = points >= highestTierPoints;

  const currentTier = isMaxTier 
    ? TIERS[TIERS.length - 1] 
    : currentTierIndex >= 0 
      ? TIERS[currentTierIndex] 
      : null;
      
  const nextTier = isMaxTier 
    ? null 
    : currentTierIndex + 1 < TIERS.length 
      ? TIERS[currentTierIndex + 1] 
      : TIERS[0];

  const pointsStart = currentTier ? currentTier.points : 0;
  const pointsEnd = nextTier ? nextTier.points : highestTierPoints;
  const progressPercent = isMaxTier 
    ? 100 
    : Math.min(100, Math.max(0, ((points - pointsStart) / (pointsEnd - pointsStart)) * 100));
  const pointsNeeded = nextTier ? nextTier.points - points : 0;

  return (
    <div className="space-y-8 w-full" style={{ fontFamily: '"DM Sans", "Inter", sans-serif' }}>
      {/* Section Header */}
      <div className="space-y-2">
        <p className="text-warm-brown-light text-sm tracking-wide">Your benefits</p>
        <h2 
          className="text-3xl md:text-4xl text-warm-brown italic"
          style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
        >
          Rewards & prizes 🎁
        </h2>
        {/* Squiggly underline */}
        <svg width="110" height="10" viewBox="0 0 110 10" fill="none" className="mt-1">
          <path d="M2 5C8 2 14 8 20 5C26 2 32 8 38 5C44 2 50 8 56 5C62 2 68 8 74 5C80 2 86 8 92 5C98 2 104 8 108 5" stroke="#F2CC8F" strokeWidth="2.5" strokeLinecap="round" opacity="0.6"/>
        </svg>
      </div>

      {/* Progress Overview Card */}
      <div className="p-6 md:p-8 rounded-3xl bg-white/80 border border-warm-peach/40 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 flex-1 w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{currentTier ? (TIERS.find(t => t.category === currentTier.category)?.emoji || '🌱') : '🌱'}</span>
              <div>
                <div className="text-xs text-warm-brown-light">You're currently</div>
                <div 
                  className="text-xl text-warm-brown"
                  style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                >
                  {currentTier ? `${currentTier.category}` : 'Just getting started'}
                </div>
              </div>
            </div>
            {!isMaxTier && nextTier && (
              <div className="text-right">
                <div className="text-xs text-warm-brown-light">Next up</div>
                <div className="text-sm font-semibold text-warm-coral">
                  {nextTier.category} {TIERS.find(t => t.category === nextTier.category)?.emoji}
                </div>
              </div>
            )}
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-1.5 pt-2">
            <div className="h-3 w-full bg-warm-cream-deep rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-warm-coral to-warm-gold rounded-full"
              />
            </div>
            <div className="flex justify-between text-xs text-warm-brown-light">
              <span>{points} points</span>
              <span>{pointsEnd} points</span>
            </div>
          </div>
        </div>
        
        {!isMaxTier && nextTier && (
          <div className="px-6 py-4 rounded-2xl bg-warm-peach/30 text-center min-w-[180px] w-full md:w-auto shrink-0">
            <div className="text-xs text-warm-brown-light">You need</div>
            <div 
              className="text-2xl text-warm-brown"
              style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
            >
              {pointsNeeded}
            </div>
            <div className="text-xs text-warm-brown-light mt-0.5">more points to level up 💪</div>
          </div>
        )}
      </div>

      {/* Tier Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {TIERS.map((tier, i) => {
          const isUnlocked = points >= tier.points;
          const isNext = points < tier.points && (i === 0 || points >= TIERS[i - 1].points);
          
          return (
            <motion.div
              key={tier.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileHover={{ y: -4 }}
              className={`p-6 rounded-3xl border-2 ${tier.borderColor} ${tier.bgColor} shadow-sm flex flex-col justify-between gap-5 transition-all duration-300 relative overflow-hidden`}
            >
              {/* Top Row: Level + Status */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-warm-brown-light font-medium">
                  {tier.sub}
                </span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  isUnlocked 
                    ? 'bg-warm-sage-light text-warm-sage' 
                    : isNext 
                      ? 'bg-warm-gold-light text-warm-brown-light'
                      : 'bg-warm-cream-deep text-warm-brown-light/50'
                }`}>
                  {isUnlocked ? 'Claimed! 🎉' : isNext ? 'Almost there!' : 'Locked 🔒'}
                </span>
              </div>

              {/* Emoji + Title */}
              <div className="flex items-center gap-3 py-1">
                <span className="text-4xl">{tier.emoji}</span>
                <div>
                  <h4 
                    className="text-xl text-warm-brown"
                    style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                  >
                    {tier.category}
                  </h4>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-3 pt-3 border-t border-warm-brown/5">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-warm-brown-light">Points needed</span>
                  <span className="font-semibold text-warm-brown">{tier.points}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-warm-brown-light">You get</span>
                  <span className="font-semibold text-warm-brown text-xs">
                    {tier.gift}
                  </span>
                </div>
              </div>

              {/* Claim Button */}
              <button
                disabled={!isUnlocked}
                className={`w-full py-3 rounded-full font-medium text-sm transition-all duration-300 ${
                  isUnlocked 
                    ? 'bg-warm-sage text-white hover:bg-warm-sage/85 active:scale-[0.97] shadow-sm cursor-pointer' 
                    : isNext 
                      ? 'bg-warm-gold-light text-warm-brown-light border border-warm-gold/30 cursor-not-allowed'
                      : 'bg-warm-cream-deep text-warm-brown-light/40 cursor-not-allowed'
                }`}
              >
                {isUnlocked ? 'Collect reward 🎁' : isNext ? 'Keep going! 💪' : 'Locked'}
              </button>

              {/* Subtle ping for next level */}
              {isNext && (
                <div className="absolute top-5 right-5 w-2 h-2 bg-warm-coral rounded-full animate-ping" />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
