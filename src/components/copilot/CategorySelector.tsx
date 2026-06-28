import React from 'react';
import { motion } from 'motion/react';
import { 
  Droplets, 
  Trash2, 
  Construction, 
  ShieldAlert, 
  Trees, 
  MoreHorizontal,
  Flame,
  Car
} from 'lucide-react';

export interface Category {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  department: string;
  type?: 'standard' | 'emergency';
}

export const CATEGORIES: Category[] = [
  { id: 'fire', title: 'Fire Emergency', description: 'Immediate threat', icon: <Flame size={18} />, department: 'Fire Department', type: 'emergency' },
  { id: 'accident', title: 'Road Accident', description: 'Emergency response', icon: <Car size={18} />, department: 'Police & Ambulance', type: 'emergency' },
  { id: 'utility', title: 'Public Utility', description: 'Water, Electricity, Gas', icon: <Droplets size={18} />, department: 'Municipal Utilities Division', type: 'standard' },
  { id: 'infrastructure', title: 'Civil Works', description: 'Roads, Bridges, Pavement', icon: <Construction size={18} />, department: 'Engineering & Infrastructure', type: 'standard' },
  { id: 'sanitation', title: 'Sanitation', description: 'Waste, Drainage, Cleaning', icon: <Trash2 size={18} />, department: 'Public Health Department', type: 'standard' },
  { id: 'safety', title: 'Public Safety', description: 'Lighting, Hazards, Security', icon: <ShieldAlert size={18} />, department: 'Civic Safety Oversight', type: 'standard' },
  { id: 'environment', title: 'Environment', description: 'Parks, Trees, Air Quality', icon: <Trees size={18} />, department: 'Green Vadodara Initiative', type: 'standard' },
  { id: 'other', title: 'General', description: 'Other civic concerns', icon: <MoreHorizontal size={18} />, department: 'General Civic Administration', type: 'standard' },
];

interface CategorySelectorProps {
  selectedId?: string;
  onSelect: (cat: Category) => void;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({ selectedId, onSelect }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {CATEGORIES.map((cat, idx) => {
        const isEmergency = cat.type === 'emergency';
        const isSelected = selectedId === cat.id;
        
        return (
          <motion.button
            key={cat.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelect(cat)}
            className={`
              group relative flex items-center gap-6 p-8 rounded-[3rem] transition-all duration-700 text-left
              ${isSelected 
                ? isEmergency ? 'bg-red-900 border-red-700 shadow-2xl scale-[1.02]' : 'bg-white border-white shadow-2xl scale-[1.02]' 
                : isEmergency ? 'bg-red-950/60 border-red-900/50 hover:bg-red-900/40 hover:border-red-600' : 'bg-stone-950 border-white/5 hover:border-white/20'
              }
              border
            `}
          >
            <div className={`
              w-14 h-14 rounded-full flex items-center justify-center transition-all duration-700 shrink-0
              ${isSelected 
                ? isEmergency ? 'bg-white/20 text-white' : 'bg-stone-900 text-white'
                : isEmergency ? 'bg-red-900/50 text-red-400 group-hover:bg-red-600 group-hover:text-white' : 'bg-stone-900 text-stone-500 group-hover:bg-white group-hover:text-stone-900'
              }
            `}>
              {cat.icon}
            </div>
            
            <div className="flex-1 overflow-hidden">
              <h3 className={`
                text-lg font-bold transition-colors duration-700
                ${isSelected ? isEmergency ? 'text-white' : 'text-stone-900' : 'text-white'}
              `}>
                {cat.title}
              </h3>
              <p className={`
                text-[10px] font-bold uppercase tracking-[0.2em] mt-1 transition-colors duration-700 truncate
                ${isSelected ? isEmergency ? 'text-red-100' : 'text-stone-500' : isEmergency ? 'text-red-500/70' : 'text-stone-600'}
              `}>
                {cat.description}
              </p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
