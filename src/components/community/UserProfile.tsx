import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Award, Star, Shield, 
  MapPin, CheckCircle2, TrendingUp, 
  ChevronRight, LogOut, Settings, Bell,
  Target, Zap, Heart
} from 'lucide-react';
import { doc, onSnapshot, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const USER_EMAIL = 'antigravityxchinmay@gmail.com';

export const UserProfile: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [profile, setProfile] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Listen to user profile
    const profileRef = doc(db, 'profiles', USER_EMAIL);
    const unsubscribeProfile = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      } else {
        // Initialize profile
        const initialProfile = {
          name: 'Chinmay',
          email: USER_EMAIL,
          points: 120,
          level: 4,
          badges: ['Early Adopter', 'Urban Sentinel', 'Validator'],
          joinedAt: new Date().toISOString()
        };
        setDoc(profileRef, initialProfile);
        setProfile(initialProfile);
      }
    });

    // 2. Fetch user reports
    const q = query(collection(db, 'issues'), where('citizenEmail', '==', USER_EMAIL));
    const unsubscribeReports = onSnapshot(q, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubscribeProfile();
      unsubscribeReports();
    };
  }, []);

  if (!profile) return null;

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Profile Section */}
      <div className="p-12 md:p-20 rounded-[4rem] bg-stone-900 text-white relative overflow-hidden shadow-3xl">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-12 md:gap-20">
          <div className="relative">
            <div className="w-48 h-48 rounded-full border-4 border-white/10 p-2 overflow-hidden bg-white/5 backdrop-blur-2xl">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-stone-800 to-stone-900 flex items-center justify-center">
                <User size={80} className="text-stone-700" />
              </div>
            </div>
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -bottom-2 -right-2 w-16 h-16 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-2xl border-4 border-stone-900"
            >
              <Award size={32} className="text-white" />
            </motion.div>
          </div>

          <div className="flex-1 text-center md:text-left space-y-8">
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center gap-4 justify-center md:justify-start">
                <h1 className="text-6xl font-bold tracking-tighter">{profile.name}</h1>
                <div className="px-6 py-2 rounded-full bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-[0.3em] w-fit mx-auto md:mx-0">
                  Level {profile.level} Citizen
                </div>
              </div>
              <div className="flex items-center gap-6 justify-center md:justify-start text-stone-400 font-bold">
                <div className="flex items-center gap-2">
                  <MapPin size={16} />
                  <span>Vadodara, GJ</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield size={16} />
                  <span>Elite Contributor</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <StatBlock label="Civic Points" value={profile.points.toString()} icon={<Zap size={14} className="text-amber-400" />} />
              <StatBlock label="Total Reports" value={reports.length.toString()} icon={<Target size={14} className="text-rose-400" />} />
              <StatBlock label="Resolutions" value={reports.filter(r => r.status === 'Resolved').length.toString()} icon={<CheckCircle2 size={14} className="text-emerald-400" />} />
              <StatBlock label="Appreciations" value="48" icon={<Heart size={14} className="text-pink-400" />} />
            </div>
          </div>
        </div>
      </div>

      {/* Gamification Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Badges & Achievements */}
        <div className="lg:col-span-2 space-y-12">
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-stone-900 tracking-tight">Achievements</h3>
              <button className="text-[10px] font-bold uppercase tracking-widest text-stone-400 hover:text-stone-900 transition-colors">View All</button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {profile.badges.map((badge: string, i: number) => (
                <AchievementCard key={i} title={badge} icon={<Star className="text-amber-500" />} />
              ))}
              <AchievementCard title="Safety First" locked icon={<Shield className="text-stone-300" />} />
            </div>
          </section>

          <section className="space-y-8">
            <h3 className="text-2xl font-bold text-stone-900 tracking-tight">Civic Activity</h3>
            <div className="space-y-4">
              {reports.map((report) => (
                <ActivityRow key={report.id} report={report} />
              ))}
              {reports.length === 0 && (
                <div className="p-12 rounded-[2.5rem] bg-stone-50 border border-stone-100 text-center space-y-4">
                  <p className="text-stone-400 font-bold">No reports logged yet.</p>
                  <button className="px-8 py-4 rounded-full bg-stone-900 text-white text-[10px] font-bold uppercase tracking-widest shadow-xl">Report Issue</button>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Level Progress & Sidebar */}
        <div className="space-y-12">
          <div className="p-10 rounded-[3rem] bg-white border border-stone-100 shadow-sm space-y-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Next Milestone</h4>
                <span className="text-[10px] font-bold text-stone-900">180 / 250 XP</span>
              </div>
              <div className="w-full h-2 bg-stone-50 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '72%' }}
                  className="h-full bg-stone-900" 
                />
              </div>
              <p className="text-[10px] font-bold text-stone-400 text-center">
                70 more points to reach <span className="text-stone-900">Level 5 Master Citizen</span>
              </p>
            </div>

            <div className="space-y-6 pt-6 border-t border-stone-50">
              <ProfileLink icon={<Bell size={18} />} label="Notifications" badge="3" />
              <ProfileLink icon={<TrendingUp size={18} />} label="Contribution Stats" />
              <ProfileLink icon={<Settings size={18} />} label="Security Settings" />
              <ProfileLink icon={<LogOut size={18} />} label="Sign Out" danger />
            </div>
          </div>

          <div className="p-10 rounded-[3rem] bg-emerald-500 text-white shadow-2xl relative overflow-hidden group cursor-pointer">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
             <div className="relative z-10 space-y-4">
                <Award size={32} />
                <h4 className="text-xl font-bold tracking-tight">Refer a Citizen</h4>
                <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest leading-relaxed">
                  Earn 50 bonus points for every verified resident you invite.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBlock = ({ label, value, icon }: any) => (
  <div className="space-y-1 text-center md:text-left">
    <div className="flex items-center gap-2 justify-center md:justify-start">
      {icon}
      <span className="text-2xl font-bold tracking-tighter">{value}</span>
    </div>
    <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-stone-500">{label}</p>
  </div>
);

const AchievementCard = ({ title, icon, locked }: any) => (
  <div className={`p-8 rounded-[2.5rem] flex flex-col items-center gap-4 text-center transition-all duration-500 ${locked ? 'bg-stone-50 grayscale opacity-40' : 'bg-white border border-stone-100 shadow-sm hover:shadow-xl hover:border-stone-900'}`}>
    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${locked ? 'bg-stone-100' : 'bg-stone-50'}`}>
      {React.cloneElement(icon, { size: 28 })}
    </div>
    <div>
      <h5 className="text-[11px] font-bold text-stone-900 uppercase tracking-widest">{title}</h5>
      {!locked && <p className="text-[7px] font-bold text-emerald-500 uppercase tracking-widest mt-1">Unlocked</p>}
    </div>
  </div>
);

const ActivityRow = ({ report }: any) => (
  <div className="p-8 rounded-[2rem] bg-white border border-stone-50 hover:border-stone-900 transition-all duration-500 group flex items-center justify-between">
    <div className="flex items-center gap-6">
      <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-sm">
        <img src={report.image} className="w-full h-full object-cover" alt="" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-stone-900 tracking-tight">{report.title}</h4>
        <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest mt-1">{report.location} • {report.status}</p>
      </div>
    </div>
    <ChevronRight size={20} className="text-stone-200 group-hover:text-stone-900 transition-colors" />
  </div>
);

const ProfileLink = ({ icon, label, badge, danger }: any) => (
  <button className={`w-full flex items-center justify-between group py-2 ${danger ? 'text-rose-500' : 'text-stone-400 hover:text-stone-900'}`}>
    <div className="flex items-center gap-4">
      <div className="transition-transform group-hover:scale-110">
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </div>
    {badge ? (
      <span className="px-2 py-0.5 rounded-full bg-stone-900 text-white text-[8px] font-bold">{badge}</span>
    ) : (
      <ChevronRight size={14} className="opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
    )}
  </button>
);
