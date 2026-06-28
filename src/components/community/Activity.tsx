import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Clock, Hammer, Activity } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

export const CommunityActivity: React.FC = () => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'issues'),
      orderBy('createdAt', 'desc'),
      limit(4)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => {
        const data = doc.data();
        const timeAgo = (timestamp: string) => {
          const seconds = Math.floor((new Date().getTime() - new Date(timestamp).getTime()) / 1000);
          if (seconds < 60) return 'Just now';
          const minutes = Math.floor(seconds / 60);
          if (minutes < 60) return `${minutes}m ago`;
          const hours = Math.floor(minutes / 60);
          return `${hours}h ago`;
        };

        return {
          id: doc.id,
          time: timeAgo(data.createdAt),
          action: `${data.category || 'Issue'} reported`,
          location: data.location?.address?.split(',')[0] || 'Vadodara',
          status: data.status,
          color: data.status === 'RESOLVED' ? 'text-emerald-500' : 'text-blue-500'
        };
      });
      setActivities(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-24 bg-stone-100 rounded-3xl" />
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {activities.length > 0 ? activities.map((activity, idx) => (
        <motion.div
          key={activity.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="p-6 rounded-3xl bg-white border border-stone-100 flex items-center gap-6 group hover:shadow-lg transition-all duration-500"
        >
          <div className={`w-10 h-10 rounded-2xl bg-stone-50 flex items-center justify-center transition-colors group-hover:bg-stone-900 group-hover:text-white ${activity.color}`}>
            {activity.status === 'RESOLVED' ? <CheckCircle2 size={14} /> : <Activity size={14} />}
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-widest text-stone-400 mb-1 flex items-center gap-2">
              <Clock size={10} />
              {activity.time}
            </p>
            <p className="text-sm font-semibold text-stone-900 truncate">{activity.action}</p>
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-tighter">in {activity.location}</p>
          </div>
        </motion.div>
      )) : (
        <div className="col-span-full py-12 text-center text-stone-400 font-bold uppercase tracking-widest text-[10px]">
          No recent activity observed
        </div>
      )}
    </div>
  );
};
