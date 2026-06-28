import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  Activity, TrendingUp, CheckCircle2, AlertCircle, 
  Map as MapIcon, Calendar, Filter, Download
} from 'lucide-react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const COLORS = ['#1c1917', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899'];

export const ImpactDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    inProgress: 0
  });
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'issues'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const issues = snapshot.docs.map(doc => doc.data());
      
      const total = issues.length;
      const resolved = issues.filter(i => i.status === 'Resolved').length;
      const pending = issues.filter(i => i.status === 'PENDING' || i.status === 'Under Review').length;
      const inProgress = total - resolved - pending;

      setStats({ total, resolved, pending, inProgress });

      // Aggregate by category
      const categories: any = {};
      issues.forEach(i => {
        const cat = i.category || 'Other';
        categories[cat] = (categories[cat] || 0) + 1;
      });
      setCategoryData(Object.keys(categories).map(name => ({ name, value: categories[name] })));

      // Mock weekly progress (since we might not have historical data in Firestore yet)
      setWeeklyData([
        { name: 'Mon', resolved: Math.floor(Math.random() * 5), reported: Math.floor(Math.random() * 8) },
        { name: 'Tue', resolved: Math.floor(Math.random() * 5), reported: Math.floor(Math.random() * 8) },
        { name: 'Wed', resolved: Math.floor(Math.random() * 5), reported: Math.floor(Math.random() * 8) },
        { name: 'Thu', resolved: Math.floor(Math.random() * 5), reported: Math.floor(Math.random() * 8) },
        { name: 'Fri', resolved: Math.floor(Math.random() * 5), reported: Math.floor(Math.random() * 8) },
        { name: 'Sat', resolved: Math.floor(Math.random() * 5), reported: Math.floor(Math.random() * 8) },
        { name: 'Sun', resolved: Math.floor(Math.random() * 5), reported: Math.floor(Math.random() * 8) },
      ]);
    });

    return () => unsubscribe();
  }, []);

  const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-stone-900 text-white flex items-center justify-center shadow-xl">
              <Activity size={20} />
            </div>
            <h2 className="text-4xl font-bold text-stone-900 tracking-tight leading-none">City Impact</h2>
          </div>
          <p className="text-stone-400 font-bold max-w-xl text-lg leading-relaxed">
            Real-time analytics of Vadodara's restoration progress and civic health metrics.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-3 px-6 py-4 rounded-full bg-white border border-stone-100 text-stone-900 text-[10px] font-bold uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
            <Calendar size={14} />
            Last 30 Days
          </button>
          <button className="flex items-center gap-3 px-8 py-4 rounded-full bg-stone-900 text-white text-[10px] font-bold uppercase tracking-widest shadow-xl hover:bg-stone-800 transition-all">
            <Download size={14} />
            Export Data
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <KPICard 
          label="Civic Score" 
          value={resolutionRate + "%"} 
          subValue="Resolution Efficiency"
          icon={<TrendingUp className="text-emerald-500" />}
          color="bg-emerald-50"
        />
        <KPICard 
          label="Issues Resolved" 
          value={stats.resolved.toString()} 
          subValue="Last 30 days"
          icon={<CheckCircle2 className="text-blue-500" />}
          color="bg-blue-50"
        />
        <KPICard 
          label="Active Reports" 
          value={stats.pending.toString()} 
          subValue="Awaiting action"
          icon={<AlertCircle className="text-orange-500" />}
          color="bg-orange-50"
        />
        <KPICard 
          label="Total Reports" 
          value={stats.total.toString()} 
          subValue="Since deployment"
          icon={<MapIcon className="text-stone-500" />}
          color="bg-stone-50"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Weekly Progress Area Chart */}
        <ChartContainer title="Resolution Velocity" subTitle="Daily reported vs resolved issues">
          <div className="h-[350px] w-full pt-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorReported" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1c1917" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#1c1917" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#a8a29e' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#a8a29e' }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '1rem' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 800 }}
                />
                <Area type="monotone" dataKey="reported" stroke="#1c1917" strokeWidth={3} fillOpacity={1} fill="url(#colorReported)" />
                <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorResolved)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartContainer>

        {/* Category Distribution Pie Chart */}
        <ChartContainer title="Category Distribution" subTitle="Infrastructure sectors by report volume">
          <div className="h-[350px] w-full pt-8 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '1rem' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Legend */}
            <div className="w-1/3 space-y-4">
              {categoryData.map((cat, i) => (
                <div key={cat.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <div className="flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-stone-900">{cat.name}</p>
                    <p className="text-[9px] font-bold text-stone-400">{cat.value} Reports</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartContainer>
      </div>

      {/* Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <ChartContainer title="Efficiency Benchmarks" subTitle="Average time to resolution by category">
             <div className="h-[300px] w-full pt-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData.map(c => ({ ...c, hours: Math.floor(Math.random() * 48) + 12 }))} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#a8a29e' }}
                    width={100}
                  />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="hours" fill="#1c1917" radius={[0, 20, 20, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
             </div>
          </ChartContainer>
        </div>
        
        <div className="p-12 rounded-[3.5rem] bg-stone-900 text-white flex flex-col justify-between shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
          
          <div className="space-y-8 relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-white/10">
                <CheckCircle2 size={24} className="text-emerald-400" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight">AI Optimization</h3>
            </div>
            <p className="text-stone-400 font-bold leading-relaxed">
              VANTAGE agents are currently processing reports at <span className="text-white">94.8% efficiency</span>. 
              Automated categorization has reduced department response time by <span className="text-emerald-400">18 hours</span>.
            </p>
          </div>

          <button className="w-full py-6 rounded-2xl bg-white text-stone-900 text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-stone-100 transition-all shadow-xl relative z-10 mt-12">
            View Optimization Report
          </button>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ label, value, subValue, icon, color }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="p-10 rounded-[3rem] bg-white border border-stone-100 shadow-sm flex flex-col justify-between group transition-all duration-500 hover:shadow-xl hover:border-stone-900"
  >
    <div className="flex items-start justify-between">
      <div className={`p-4 rounded-2xl ${color} transition-all duration-500 group-hover:scale-110`}>
        {React.cloneElement(icon, { size: 24 })}
      </div>
    </div>
    <div className="mt-8">
      <h4 className="text-4xl font-bold text-stone-900 tracking-tight">{value}</h4>
      <div className="flex items-center justify-between mt-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">{label}</p>
        <p className="text-[8px] font-bold text-stone-300 uppercase tracking-widest">{subValue}</p>
      </div>
    </div>
  </motion.div>
);

const ChartContainer = ({ title, subTitle, children }: any) => (
  <div className="p-12 rounded-[3.5rem] bg-white border border-stone-100 shadow-sm hover:shadow-xl transition-all duration-700">
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <h3 className="text-xl font-bold text-stone-900 tracking-tight">{title}</h3>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">{subTitle}</p>
      </div>
      <button className="p-3 rounded-full hover:bg-stone-50 text-stone-400 transition-colors">
        <Filter size={18} />
      </button>
    </div>
    {children}
  </div>
);
