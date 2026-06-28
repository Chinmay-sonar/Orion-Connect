import { Cpu, Activity, Database, Zap, ShieldCheck } from 'lucide-react';
import { Card, Badge } from './ui';
import { motion } from 'motion/react';

const agents = [
  {
    id: 'detection',
    name: 'Detection Agent',
    role: 'Computer Vision',
    status: 'ACTIVE',
    icon: Activity,
    color: 'text-blue-400',
    description: 'Scanning visual metadata for infrastructure failures.'
  },
  {
    id: 'architect',
    name: 'Architect Agent',
    role: 'Prioritization',
    status: 'ACTIVE',
    icon: Cpu,
    color: 'text-emerald-400',
    description: 'Analyzing risk vectors and population impact scores.'
  },
  {
    id: 'sentinel',
    name: 'Sentinel Agent',
    role: 'Verification',
    status: 'IDLE',
    icon: ShieldCheck,
    color: 'text-amber-400',
    description: 'Validating reporting authenticity across the mesh.'
  }
];

export default function AgentSwarm() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {agents.map((agent, index) => {
        const Icon = agent.icon;
        return (
          <Card key={agent.id} className="group overflow-hidden relative border-white/5 bg-[#0D0D0E]">
            <div className={`absolute top-0 right-0 h-24 w-24 -mr-8 -mt-8 opacity-10 rounded-full bg-gradient-to-br from-white to-transparent`} />
            
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2 rounded-xl bg-white/5 ${agent.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <Badge variant={agent.status === 'ACTIVE' ? 'success' : 'default'}>
                {agent.status}
              </Badge>
            </div>

            <div className="mb-2">
              <h4 className="text-sm font-bold text-white tracking-tight">{agent.name}</h4>
              <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">{agent.role}</p>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              {agent.description}
            </p>

            <div className="flex items-center gap-4 border-t border-white/5 pt-4">
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-600 uppercase font-bold tracking-tighter">Load</span>
                <div className="flex items-center gap-1">
                  <div className="h-1 flex-1 w-12 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: agent.status === 'ACTIVE' ? '65%' : '0%' }}
                      className={`h-full bg-blue-500`}
                    />
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono">24ms</span>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
