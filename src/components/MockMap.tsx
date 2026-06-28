import { Crosshair, MapPin, Navigation2, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { Card, Badge } from './ui';
import { Issue } from '../types';

interface MapProps {
  issues: Issue[];
  onSelectIssue: (issue: Issue) => void;
}

export default function MockMap({ issues, onSelectIssue }: MapProps) {
  return (
    <div className="relative h-[500px] w-full rounded-2xl bg-[#09090B] border border-white/5 overflow-hidden group">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-20" 
        style={{ backgroundImage: 'radial-gradient(#1E40AF 1px, transparent 1px)', backgroundSize: '30px 30px' }} 
      />
      
      {/* Top Overlay */}
      <div className="absolute top-6 left-6 z-10 flex flex-col gap-2">
        <Badge variant="info" className="bg-blue-600 font-mono">LIVE_MESH_OVERVIEW</Badge>
        <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 font-mono">
          <Crosshair className="h-3 w-3" />
          COORD: 40.7128° N, 74.0060° W
        </div>
      </div>

      {/* Visual Map Content (Procedural) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <svg width="100%" height="100%" className="opacity-10 stroke-blue-500/30 stroke-[0.5]">
          <path d="M0 100 Q 200 150 400 100 T 800 100" fill="none" />
          <path d="M0 300 Q 300 250 600 350 T 1200 300" fill="none" />
          <line x1="50%" y1="0" x2="50%" y2="100%" />
          <line x1="0" y1="50%" x2="100%" y2="50%" />
        </svg>
      </div>

      {/* Dynamic Issue Pins */}
      {issues.map((issue, idx) => (
        <motion.button
          key={issue.id}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: idx * 0.1 }}
          onClick={() => onSelectIssue(issue)}
          className="absolute group/pin cursor-pointer"
          style={{ 
            left: `${30 + (idx * 15) % 40}%`, 
            top: `${20 + (idx * 25) % 60}%` 
          }}
        >
          <div className="relative flex items-center justify-center">
            <div className={`absolute h-8 w-8 rounded-full animate-ping opacity-20 ${
              issue.priorityLevel === 'CRITICAL' ? 'bg-red-500' : 'bg-blue-500'
            }`} />
            <div className={`relative h-4 w-4 rounded-full border-2 border-white shadow-xl ${
              issue.priorityLevel === 'CRITICAL' ? 'bg-red-500' : 'bg-blue-500'
            }`} />
            
            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover/pin:opacity-100 transition-opacity pointer-events-none z-20">
              <div className="bg-zinc-900 border border-white/10 rounded-lg p-2 whitespace-nowrap shadow-2xl">
                <p className="text-[10px] font-bold text-white uppercase">{issue.category}</p>
                <p className="text-[8px] text-zinc-500">{issue.title}</p>
              </div>
            </div>
          </div>
        </motion.button>
      ))}

      {/* Map Controls */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2">
        <button className="p-2 rounded-lg bg-zinc-900/80 border border-white/10 text-white hover:bg-zinc-800 transition-colors backdrop-blur-md">
          <Navigation2 className="h-4 w-4" />
        </button>
        <button className="p-2 rounded-lg bg-zinc-900/80 border border-white/10 text-white hover:bg-zinc-800 transition-colors backdrop-blur-md">
          <Zap className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
