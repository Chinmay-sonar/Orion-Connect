import React from 'react';
import { motion } from 'motion/react';
import { Heart, Users, ShieldCheck } from 'lucide-react';

interface NarrativeProps {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  quote: string;
  author: string;
}

export default function CommunityNarrative({ 
  title, 
  subtitle, 
  description, 
  imageUrl, 
  quote, 
  author 
}: NarrativeProps) {
  return (
    <section className="py-40 px-6 max-w-7xl mx-auto overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] as any }}
          className="space-y-10"
        >
          <div className="space-y-4">
            <h3 className="text-accent-blue text-sm font-bold uppercase tracking-[0.3em]">{subtitle}</h3>
            <h2 className="text-5xl md:text-7xl font-bold text-white leading-[1.1] tracking-tight">{title}</h2>
          </div>
          
          <p className="text-xl text-zinc-400 font-light leading-relaxed">
            {description}
          </p>

          <div className="pt-8 border-t border-white/5 space-y-6">
            <p className="text-2xl text-white font-bold leading-relaxed">
              "{quote}"
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-zinc-800 border border-white/10 overflow-hidden">
                <img src="https://i.pravatar.cc/100?img=32" alt={author} />
              </div>
              <div>
                <div className="text-white font-bold">{author}</div>
                <div className="text-zinc-500 text-sm">Local Resident</div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 1.1, rotate: 2 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] as any }}
          className="relative group"
        >
          <div className="absolute -inset-10 bg-accent-blue/5 blur-[120px] rounded-full group-hover:bg-accent-blue/10 transition-colors duration-1000" />
          <div className="relative aspect-[4/5] rounded-[40px] overflow-hidden border border-white/10 shadow-2xl">
            <img 
              src={imageUrl} 
              alt={title} 
              className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-transparent opacity-60" />
            
            <div className="absolute bottom-10 left-10 right-10">
              <div className="glass-card p-6 border-white/10 flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-navy-900 bg-zinc-800 overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?img=${i+40}`} alt="Supporter" />
                    </div>
                  ))}
                </div>
                <div className="text-white text-sm font-medium">
                  Supported by 124 neighbors
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
