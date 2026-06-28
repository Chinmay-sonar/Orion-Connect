import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, User, MapPin, Calendar, Clock } from 'lucide-react';

interface TimelineEvent {
  id: string;
  user: string;
  action: string;
  location: string;
  time: string;
  type: 'FIX' | 'VERIFY' | 'REPORT';
}

const EVENTS: TimelineEvent[] = [
  { id: '1', user: 'Sarah Jenkins', action: 'restored a broken park bench', location: 'Riverside Park', time: '2h ago', type: 'FIX' },
  { id: '2', user: 'Marcus Chen', action: 'verified a new water leak report', location: 'SoHo District', time: '4h ago', type: 'VERIFY' },
  { id: '3', user: 'Community Hero', action: 'installed new LED lighting', location: 'Oak Avenue', time: '6h ago', type: 'FIX' },
  { id: '4', user: 'Elena Rodriguez', action: 'reported an illegal waste dump', location: 'East Side Industrial', time: '8h ago', type: 'REPORT' },
  { id: '5', user: 'David Kim', action: 'validated structural repairs', location: 'Times Square', time: '12h ago', type: 'VERIFY' },
];

export default function TransparencyTimeline() {
  return (
    <div className="relative py-12 px-6">
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5 -translate-x-1/2 hidden md:block" />
      
      <div className="max-w-4xl mx-auto space-y-12">
        {EVENTS.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className={`relative flex items-center gap-8 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
          >
            {/* Connector Dot */}
            <div className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-navy-900 border-2 border-accent-blue shadow-[0_0_10px_rgba(37,99,235,0.5)] z-10 hidden md:block" />

            {/* Content Card */}
            <div className={`flex-1 ${index % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
              <div className="glass-card p-6 inline-block w-full max-w-md">
                <div className={`flex items-center gap-3 mb-3 ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                  <div className="w-8 h-8 rounded-full bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center">
                    <User className="w-4 h-4 text-accent-blue" />
                  </div>
                  <span className="text-sm font-bold text-white">{event.user}</span>
                  <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">{event.time}</span>
                </div>
                
                <h4 className="text-lg font-medium text-white mb-2 leading-tight">
                  {event.action}
                </h4>
                
                <div className={`flex items-center gap-2 text-xs text-zinc-500 ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                  <MapPin className="w-3 h-3" />
                  <span>{event.location}</span>
                </div>
              </div>
            </div>

            {/* Spacer for the other side */}
            <div className="flex-1 hidden md:block" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
