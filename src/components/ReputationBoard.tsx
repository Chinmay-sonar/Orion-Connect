import React from 'react';
import { Award, Zap, Shield, TrendingUp, CheckCircle, Target, Star, Trophy, Heart, Leaf } from 'lucide-react';
import { Card, Badge, Button } from './ui';
import { User, Mission } from '../types';
import { motion } from 'motion/react';

interface ReputationBoardProps {
  user: User;
  activeMissions: Mission[];
  onAcceptMission: (missionId: string) => void;
}

const RANK_DETAILS: Record<string, { label: string, color: string, icon: any, desc: string }> = {
  CITIZEN: { label: 'Neighborhood Observer', color: 'text-stone-400', icon: TrendingUp, desc: 'Actively identifying community friction points.' },
  OBSERVER: { label: 'Civic Steward', color: 'text-sage-600', icon: CheckCircle, desc: 'Trusted to verify and validate local action.' },
  CONTRIBUTOR: { label: 'Community Sentinel', color: 'text-accent-gold', icon: Target, desc: 'Driving significant restoration efforts.' },
  VANGUARD: { label: 'Infrastructure Hero', color: 'text-accent-clay', icon: Zap, desc: 'A pillar of community resilience and action.' },
  ARCHITECT: { label: 'City Visionary', color: 'text-charcoal', icon: Shield, desc: 'Directly shaping the future of shared spaces.' },
};

export function ReputationBoard({ user, activeMissions, onAcceptMission }: ReputationBoardProps) {
  const rankKey = user.rank as keyof typeof RANK_DETAILS;
  const rank = RANK_DETAILS[rankKey] || RANK_DETAILS.CITIZEN;
  const RankIcon = rank.icon;

  return (
    <div className="space-y-16">
      {/* Profile Narrative */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-8 bg-white p-12 rounded-[3rem] border border-black/[0.03] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)] relative overflow-hidden flex items-center">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-12 w-full">
            <div className="relative group">
              <div className="w-40 h-40 rounded-[3rem] bg-cream flex items-center justify-center border border-black/[0.05] p-2 overflow-hidden shadow-2xl">
                <img src="https://i.pravatar.cc/400?img=12" className="rounded-[2.5rem]" alt="Profile" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 rounded-xl bg-charcoal flex items-center justify-center border-4 border-white shadow-xl">
                <Trophy className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="flex-1 text-center md:text-left space-y-6">
              <div className="space-y-2">
                <h2 className="text-5xl font-serif text-charcoal tracking-tight">{user.displayName}</h2>
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                   <span className="px-4 py-1 rounded-lg bg-cream text-[11px] font-bold uppercase tracking-widest text-charcoal/40 border border-black/[0.03]">
                     {rank.label}
                   </span>
                   <span className="px-4 py-1 rounded-lg bg-cream text-[11px] font-bold uppercase tracking-widest text-charcoal/40 border border-black/[0.03]">
                     Level {user.level}
                   </span>
                </div>
              </div>
              <p className="text-lg text-charcoal/60 max-w-md leading-relaxed">
                Contributing to a safer, cleaner, and more resilient neighborhood since January 2024. Your voice is a catalyst for restoration.
              </p>
              <div className="grid grid-cols-2 gap-4 max-w-sm">
                <div className="p-6 rounded-2xl bg-cream border border-black/[0.03]">
                  <div className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest mb-1">Civic Trust</div>
                  <div className="text-2xl font-serif text-charcoal">{user.reputation}</div>
                </div>
                <div className="p-6 rounded-2xl bg-cream border border-black/[0.03]">
                  <div className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest mb-1">Impact Score</div>
                  <div className="text-2xl font-serif text-charcoal">{user.impactCreated}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-12 rounded-[3rem] border border-black/[0.03] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div className="space-y-10">
            <h3 className="text-2xl font-serif text-charcoal">Civic Evolution</h3>
            <div className="space-y-10">
              <div>
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest mb-4">
                  <span className="text-charcoal/30">Next level</span>
                  <span className="text-charcoal">65%</span>
                </div>
                <div className="w-full bg-cream h-2 rounded-full overflow-hidden border border-black/[0.02]">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: '65%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-charcoal"
                  />
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-cream border border-black/[0.03]">
                <p className="text-[13px] text-charcoal/60 leading-relaxed">{rank.desc}</p>
              </div>
            </div>
          </div>
          <Button variant="outline" className="mt-8 rounded-lg h-12 text-[13px] font-semibold border-black/10 text-charcoal hover:bg-charcoal hover:text-white transition-all">
            Achievement journey
          </Button>
        </div>
      </section>

      {/* Missions and Challenges */}
      <section className="space-y-10">
        <div className="flex items-center justify-between border-b border-black/[0.03] pb-10">
          <div className="space-y-2">
            <h3 className="text-4xl font-serif text-charcoal">Civic Missions</h3>
            <p className="text-xl text-charcoal/60 font-normal">Direct opportunities to serve and restore your neighborhood.</p>
          </div>
          <span className="px-4 py-1.5 rounded-lg bg-white border border-black/[0.05] text-[11px] font-bold uppercase tracking-widest">3 Available</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {activeMissions.map((mission, index) => (
            <motion.div
              key={mission.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 1 }}
            >
              <div className="bg-white p-10 rounded-[2rem] border border-black/[0.03] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] transition-all duration-700">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-8">
                  <div className="flex-1 space-y-6">
                    <div className="space-y-2">
                      <h4 className="text-2xl font-serif text-charcoal tracking-tight">{mission.title}</h4>
                      <p className="text-[15px] text-charcoal/60 leading-relaxed">{mission.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-6">
                      <span className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest flex items-center gap-2">
                        <Star className="w-3.5 h-3.5" /> Reward: {mission.reward} Points
                      </span>
                      <span className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest flex items-center gap-2">
                        <Target className="w-3.5 h-3.5" /> {mission.type}
                      </span>
                    </div>
                  </div>
                  <Button 
                    variant="primary" 
                    size="md"
                    className="rounded-lg h-12 px-8 w-full sm:w-auto bg-charcoal text-white hover:bg-charcoal/90 text-[13px] font-semibold"
                    onClick={() => onAcceptMission(mission.id)}
                  >
                    Accept
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
