import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Users, CheckCircle2, Clock } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

export const PulsePanel: React.FC = () => {
  const [pulseItems, setPulseItems] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('timestamp', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        time: doc.data().timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Just now'
      }));
      setPulseItems(items);
    });
    return unsubscribe;
  }, []);

  return (
    <aside className="w-80 h-full flex flex-col gap-8 p-8 border-l border-stone-200/40 glass-dark overflow-y-auto">
      <div className="space-y-1.5 mb-2">
        <h2 className="text-[10px] font-semibold tracking-[0.4em] uppercase text-stone-400">Neighborhood</h2>
        <p className="text-[11px] text-stone-600 font-bold uppercase tracking-widest">Local Activity</p>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-stone-900" />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-stone-900">Live Feed</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {pulseItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="group p-5 rounded-2xl glass border border-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.05)] transition-all duration-500"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-xl ${
                  item.status === 'RESOLVED' ? 'bg-emerald-50 text-emerald-600' :
                  item.status === 'PENDING' ? 'bg-amber-50 text-amber-600' :
                  'bg-stone-50 text-stone-600'
                }`}>
                  {item.status === 'RESOLVED' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                </div>
                <div className="px-3 py-1 rounded-full glass border border-stone-100 flex items-center gap-2">
                  <Users className="w-3 h-3 text-stone-400" />
                  <span className="text-[9px] font-bold text-stone-700 tracking-wider uppercase">{item.priority || 'NORMAL'}</span>
                </div>
              </div>

              <h3 className="text-[11px] font-bold tracking-[0.05em] text-stone-900 uppercase leading-tight line-clamp-1">{item.title || item.category}</h3>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[9px] font-medium text-stone-400 uppercase tracking-widest line-clamp-1">{item.location?.address?.split(',')[0]}</span>
                <div className="w-1 h-1 rounded-full bg-stone-200" />
                <span className="text-[9px] font-medium text-stone-400 uppercase tracking-widest">{item.time}</span>
              </div>
            </motion.div>
          ))}
          {pulseItems.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-[10px] text-stone-400 uppercase tracking-[0.3em] font-bold">Scanning area...</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto pt-8 border-t border-stone-200/40">
        <div className="p-6 rounded-3xl glass border border-white space-y-4">
          <h4 className="text-[10px] font-bold tracking-[0.3em] uppercase text-stone-900">Recent Contributors</h4>
          <div className="flex -space-x-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-9 h-9 rounded-full border-2 border-white bg-stone-200 flex items-center justify-center text-[10px] font-bold text-stone-600 shadow-sm ring-1 ring-stone-100">
                U{i}
              </div>
            ))}
            <div className="w-9 h-9 rounded-full border-2 border-white bg-stone-900 flex items-center justify-center text-[10px] font-bold text-white shadow-sm ring-1 ring-stone-800">
              +12
            </div>
          </div>
          <p className="text-[10px] text-stone-500 font-bold leading-relaxed uppercase tracking-widest">
            Community reports active today.
          </p>
        </div>
      </div>
    </aside>
  );
};
