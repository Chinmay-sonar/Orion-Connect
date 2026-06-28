import React from 'react';
import { motion } from 'motion/react';

interface FiltersProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'All Reports' },
  { id: 'PENDING', label: 'Reported' },
  { id: 'Verified', label: 'Verified' },
  { id: 'Resolved', label: 'Resolved' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'utility', label: 'Utility' },
  { id: 'sanitation', label: 'Sanitation' },
  { id: 'safety', label: 'Public Safety' },
];

export const CommunityFilters: React.FC<FiltersProps> = ({ activeFilter, onFilterChange }) => {
  return (
    <div className="flex flex-wrap gap-3">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onFilterChange(cat.id)}
          className="relative group px-6 py-3 rounded-full transition-all duration-500 overflow-hidden"
        >
          <div className={`
            absolute inset-0 transition-all duration-500
            ${activeFilter === cat.id ? 'bg-stone-900' : 'bg-white border border-stone-100 group-hover:border-stone-900'}
          `} />
          <span className={`
            relative z-10 text-[10px] font-bold uppercase tracking-widest transition-colors duration-500
            ${activeFilter === cat.id ? 'text-white' : 'text-stone-400 group-hover:text-stone-900'}
          `}>
            {cat.label}
          </span>
        </button>
      ))}
    </div>
  );
};
