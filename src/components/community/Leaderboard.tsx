import React from 'react';
import { ShieldCheck, Award } from 'lucide-react';

const CONTRIBUTORS = [
  { id: '1', name: 'Dr. Rahul Verma', points: 2450, impact: 'High', reports: 42 },
  { id: '2', name: 'Ananya Desai', points: 1820, impact: 'Medium', reports: 28 },
  { id: '3', name: 'Vikram Singh', points: 1560, impact: 'Medium', reports: 31 },
];

export const Leaderboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {CONTRIBUTORS.map((c, idx) => (
        <div key={c.id} className="group flex items-center justify-between p-6 rounded-[2rem] border border-stone-100 bg-white hover:border-stone-900 transition-all duration-500">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-stone-50 flex items-center justify-center font-bold text-stone-400">
                {c.name[0]}
              </div>
              {idx === 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-stone-900 rounded-full flex items-center justify-center border-2 border-white">
                  <Award size={10} className="text-white" />
                </div>
              )}
            </div>
            <div>
              <p className="text-base font-semibold text-stone-900">{c.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <ShieldCheck size={12} className="text-emerald-500" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-stone-400">{c.reports} Reports Resolved</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-stone-900">{c.points}</p>
            <p className="text-[8px] font-bold uppercase tracking-widest text-stone-400">Impact Score</p>
          </div>
        </div>
      ))}
      <button className="w-full py-4 rounded-2xl border border-dashed border-stone-200 text-stone-400 text-[10px] font-bold uppercase tracking-[0.2em] hover:border-stone-400 hover:text-stone-900 transition-all duration-500">
        View Full Leaderboard
      </button>
    </div>
  );
};
