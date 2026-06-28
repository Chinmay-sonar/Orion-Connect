import React from 'react';
import { motion } from 'motion/react';
import { Phone, Mail, ExternalLink } from 'lucide-react';
import { EMERGENCY_SERVICES } from './data';

export const EmergencyPanel: React.FC = () => {
  return (
    <aside className="w-80 h-full flex flex-col gap-8 p-8 border-r border-stone-200/40 glass-dark overflow-y-auto">
      <div className="space-y-1.5 mb-2">
        <h2 className="text-[10px] font-bold tracking-[0.4em] uppercase text-stone-400">Emergency</h2>
        <p className="text-[11px] text-stone-600 font-bold uppercase tracking-widest">Emergency Contacts</p>
      </div>

      <div className="flex flex-col gap-4">
        {EMERGENCY_SERVICES.map((service, idx) => (
          <motion.div
            key={service.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="group p-5 rounded-2xl glass border border-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.05)] transition-all duration-500"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-stone-50 flex items-center justify-center text-stone-600 group-hover:bg-stone-900 group-hover:text-white transition-all duration-500">
                  {service.icon}
                </div>
                <div>
                  <h3 className="text-[11px] font-bold tracking-widest text-stone-900 uppercase">{service.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`w-1 h-1 rounded-full ${service.status === 'Online' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <span className="text-[9px] font-medium text-stone-400 uppercase tracking-tighter">{service.status}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${service.phone}`}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-stone-50/50 border border-stone-100 text-stone-600 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all duration-500"
              >
                <Phone className="w-3 h-3" />
                <span className="text-[9px] font-bold uppercase tracking-widest">{service.phone}</span>
              </a>
              <a
                href={`mailto:${service.email}`}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-stone-50/50 border border-stone-100 text-stone-600 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all duration-500"
              >
                <Mail className="w-3 h-3" />
                <span className="text-[9px] font-bold uppercase tracking-widest">Email</span>
              </a>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-auto p-6 rounded-3xl bg-stone-900 text-white space-y-4">
        <div className="flex items-center gap-3">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h4 className="text-[10px] font-bold tracking-[0.3em] uppercase">Status Overview</h4>
        </div>
        <p className="text-[10px] text-stone-400 leading-relaxed font-medium">
          Response efficiency currently at <span className="text-white font-mono">98.4%</span> across all municipal sectors.
        </p>
      </div>
    </aside>
  );
};

import { Activity } from 'lucide-react';
