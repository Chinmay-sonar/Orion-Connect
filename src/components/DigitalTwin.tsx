import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  MapPin, 
  Activity, 
  Layers,
  Crosshair,
  Info,
  Eye,
  Wind
} from 'lucide-react';
import { Card, Badge, Button } from './ui';
import { Issue, GeoPoint } from '../types';

interface DigitalTwinProps {
  issues: Issue[];
  onFocusIssue: (id: string) => void;
}

export function DigitalTwin({ issues, onFocusIssue }: DigitalTwinProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [activeLayer, setActiveLayer] = useState<'ISSUES' | 'HEALTH'>('ISSUES');

  const mapWidth = 800;
  const mapHeight = 500;

  const project = useMemo(() => {
    const minLat = 40.70;
    const maxLat = 40.78;
    const minLng = -74.02;
    const maxLng = -73.94;

    return (point: GeoPoint) => ({
      x: ((point.lng - minLng) / (maxLng - minLng)) * mapWidth,
      y: mapHeight - ((point.lat - minLat) / (maxLat - minLat)) * mapHeight
    });
  }, []);

  return (
    <div className="bg-white rounded-[3rem] overflow-hidden relative min-h-[800px] flex flex-col border border-black/[0.03] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)]">
      {/* Header Overlay */}
      <div className="absolute top-12 left-12 z-20 flex flex-col gap-8">
        <div>
          <h2 className="text-4xl font-serif text-charcoal">The Digital Twin</h2>
          <p className="text-[13px] font-medium text-charcoal/40 mt-2">Real-time community restoration pulse</p>
        </div>

        <div className="flex gap-4">
          {(['ISSUES', 'HEALTH'] as const).map((layer) => (
            <button
              key={layer}
              onClick={() => setActiveLayer(layer)}
              className={`px-8 py-3 rounded-lg text-[13px] font-semibold transition-all ${
                activeLayer === layer 
                  ? 'bg-charcoal text-white' 
                  : 'bg-cream text-charcoal/40 hover:text-charcoal'
              }`}
            >
              {layer.charAt(0) + layer.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Map Visualization Area */}
      <div className="flex-1 relative bg-cream/50 overflow-hidden cursor-crosshair">
        <svg 
          viewBox={`0 0 ${mapWidth} ${mapHeight}`} 
          className="w-full h-full opacity-60"
        >
          <rect width="100%" height="100%" fill="transparent" />

          {/* Road Network (Subtle) */}
          <g stroke="#000000" strokeOpacity="0.03" strokeWidth="1" fill="none">
            <path d="M 0 120 Q 400 150 800 120" />
            <path d="M 0 320 Q 400 280 800 350" />
            <path d="M 120 0 Q 140 250 120 500" />
            <path d="M 320 0 Q 300 250 340 500" />
            <path d="M 520 0 Q 540 250 520 500" />
          </g>

          {/* Issues Layer */}
          {activeLayer === 'ISSUES' && issues.map((issue) => {
            const pos = project(issue.location);
            const isHovered = hoveredNode === issue.id;

            return (
              <g 
                key={issue.id} 
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNode(issue.id)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={() => onFocusIssue(issue.id)}
              >
                <motion.circle
                  cx={pos.x} cy={pos.y}
                  r={isHovered ? 12 : 8}
                  fill={issue.status === 'RESOLVED' ? '#7a8c74' : issue.priorityLevel === 'CRITICAL' ? '#b8735d' : '#1a1a1a'}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                />
                
                {issue.priorityLevel === 'CRITICAL' && issue.status !== 'RESOLVED' && (
                  <motion.circle
                    cx={pos.x} cy={pos.y}
                    r={20}
                    fill="none"
                    stroke="#b8735d"
                    strokeWidth="1"
                    strokeOpacity="0.2"
                    animate={{ scale: [1, 2], opacity: [0.4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip */}
        <AnimatePresence>
          {hoveredNode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute pointer-events-none z-30"
              style={{ 
                left: project(issues.find(i => i.id === hoveredNode)!.location).x, 
                top: project(issues.find(i => i.id === hoveredNode)!.location).y - 140,
                transform: 'translateX(-50%)'
              }}
            >
              {issues.filter(i => i.id === hoveredNode).map(issue => (
                <div key={issue.id} className="bg-white p-6 rounded-2xl border border-black/[0.05] shadow-2xl w-80">
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${issue.priorityLevel === 'CRITICAL' ? 'text-accent-clay' : 'text-sage-600'}`}>
                      {issue.priorityLevel} Impact
                    </span>
                  </div>
                  <h4 className="text-2xl font-serif text-charcoal mb-2">{issue.title}</h4>
                  <p className="text-[13px] text-charcoal/60 line-clamp-2">{issue.address}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Info Rail */}
      <div className="px-12 py-10 bg-cream border-t border-black/[0.03] flex items-center justify-between">
        <div className="flex gap-12">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest">Network</p>
            <p className="text-2xl font-serif text-charcoal">98.4% Live</p>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-charcoal/30 uppercase tracking-widest">Active nodes</p>
            <p className="text-2xl font-serif text-charcoal">{issues.length}</p>
          </div>
        </div>
        
        <Button variant="primary" className="rounded-lg px-8 bg-charcoal text-white hover:bg-charcoal/90 h-12 text-[13px] font-semibold">
          Focus neighborhood
        </Button>
      </div>
    </div>
  );
}
