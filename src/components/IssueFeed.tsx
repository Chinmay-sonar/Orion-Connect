import React from 'react';
import { Clock, MapPin, ChevronRight, CheckCircle, AlertTriangle, Users } from 'lucide-react';
import { Badge, Card } from './ui';
import { Issue } from '../types';
import { formatRelativeTime } from '../lib/utils';
import { motion } from 'motion/react';

interface IssueFeedProps {
  issues: Issue[];
  onIssueClick: (issue: Issue) => void;
}

export default function IssueFeed({ issues, onIssueClick }: IssueFeedProps) {
  return (
    <div className="space-y-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-black/[0.03] pb-16">
         <div className="space-y-4">
            <h2 className="text-6xl font-serif text-charcoal">Civic Feed</h2>
            <p className="text-xl text-charcoal-light font-normal max-w-xl opacity-80">
               A transparent ledger of collective action, from prediction to restoration.
            </p>
         </div>
         <div className="flex items-center gap-6">
            <span className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest">Filter</span>
            <div className="flex gap-2">
               {['All', 'Critical', 'Verified', 'Resolved'].map(filter => (
                 <button key={filter} className="px-6 py-2 rounded-lg border border-black/[0.05] text-[11px] font-bold uppercase tracking-widest hover:bg-charcoal hover:text-white transition-all">
                    {filter}
                 </button>
               ))}
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-12">
        {issues.map((issue, index) => (
          <motion.div
            key={issue.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onIssueClick(issue)}
            className="group cursor-pointer"
          >
            <div 
              className="bg-white rounded-[2rem] overflow-hidden h-full flex flex-col border border-black/[0.03] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] transition-all duration-700 hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)]"
            >
              <div className="relative h-64 w-full overflow-hidden">
                <img 
                  src={issue.imageUrl} 
                  className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                  alt={issue.title} 
                />
                <div className="absolute top-6 left-6">
                  <span className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/90 backdrop-blur-md shadow-sm ${issue.status === 'RESOLVED' ? 'text-sage-600' : 'text-charcoal'}`}>
                    {issue.status}
                  </span>
                </div>
              </div>

              <div className="p-10 flex-1 flex flex-col">
                <div className="flex items-center gap-3 text-[11px] font-bold text-charcoal/40 uppercase tracking-widest mb-4">
                  <MapPin className="w-3.5 h-3.5 text-accent-clay" />
                  {issue.category}
                </div>
                
                <h4 className="text-3xl font-serif text-charcoal mb-4 group-hover:text-sage-600 transition-colors leading-tight">
                  {issue.title}
                </h4>
                
                <p className="text-base text-charcoal/60 mb-10 line-clamp-2 leading-relaxed">
                  {issue.description}
                </p>

                <div className="mt-auto pt-8 border-t border-black/[0.03] flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="flex -space-x-3">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-stone-100 overflow-hidden shadow-sm">
                            <img src={`https://i.pravatar.cc/100?img=${i + 35}`} className="w-full h-full object-cover" alt="Avatar" />
                          </div>
                        ))}
                      </div>
                      <span className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest">+12 Stewards</span>
                   </div>
                   <div className="w-10 h-10 rounded-lg bg-cream flex items-center justify-center text-charcoal group-hover:bg-charcoal group-hover:text-white transition-all duration-500">
                      <ChevronRight className="w-5 h-5" />
                   </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {issues.length === 0 && (
          <div className="col-span-full py-40 flex flex-col items-center justify-center text-center">
            <h3 className="text-4xl font-serif text-charcoal mb-4">Neighborhood Serenity</h3>
            <p className="text-lg text-charcoal-light max-w-sm mx-auto opacity-70">Our streets are currently at peak resilience. No active concerns detected.</p>
          </div>
        )}
      </div>
    </div>
  );
}
