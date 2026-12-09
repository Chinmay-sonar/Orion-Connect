import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pencil, Trash2, X, Save, Tag, MapPin, Clock, ImagePlus } from 'lucide-react';
import { RewardMatrix } from './gamify/RewardMatrix';
import { CivicChallenges } from './gamify/CivicChallenges';
import { CommunityMap } from './community/Map';
import { useCivicData } from '../hooks/useCivicData';
import { db } from '../lib/firebase';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { compressImage } from '../lib/imageUtils';

/* ─── Decorative Doodle SVGs ─── */

const DoodleStar = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="28" height="28" viewBox="0 0 28 28" fill="none">
    <path d="M14 2L16.5 10.5L25 14L16.5 17.5L14 26L11.5 17.5L3 14L11.5 10.5L14 2Z" fill="currentColor" opacity="0.5"/>
  </svg>
);

const DoodleSparkle = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M10 1L11.5 8.5L19 10L11.5 11.5L10 19L8.5 11.5L1 10L8.5 8.5L10 1Z" fill="currentColor" opacity="0.35"/>
  </svg>
);

const DoodleHeart = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="22" height="20" viewBox="0 0 22 20" fill="none">
    <path d="M11 19S1 12.5 1 6.5C1 3.46 3.46 1 6.5 1C8.24 1 9.83 1.81 11 3.08C12.17 1.81 13.76 1 15.5 1C18.54 1 21 3.46 21 6.5C21 12.5 11 19 11 19Z" fill="currentColor" opacity="0.25"/>
  </svg>
);

const DoodleLeaf = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22L6.66 19.7C7.14 19.87 7.64 20 8 20C19 20 22 3 22 3C21 5 14 5.25 9 6.25C4 7.25 2 11.5 2 13.5C2 15.5 3.75 17.25 3.75 17.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="currentColor" opacity="0.2"/>
  </svg>
);

const SquigglyLine = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="120" height="12" viewBox="0 0 120 12" fill="none">
    <path d="M2 6C10 2 18 10 26 6C34 2 42 10 50 6C58 2 66 10 74 6C82 2 90 10 98 6C106 2 114 10 118 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

const WaveDivider = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="100%" height="24" viewBox="0 0 800 24" preserveAspectRatio="none" fill="none">
    <path d="M0 12C50 4 100 20 150 12C200 4 250 20 300 12C350 4 400 20 450 12C500 4 550 20 600 12C650 4 700 20 750 12C800 4 800 12 800 12V24H0V12Z" fill="currentColor" opacity="0.06"/>
  </svg>
);

// --- Main Page ---

export const GamifyPage = ({ onNavigate, onOpenProfile }: { onNavigate: (page: any) => void; onOpenProfile: () => void }) => {
  const { stats, userReports } = useCivicData();
  const [points, setPoints] = useState(1420);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [showFullMap, setShowFullMap] = useState(false);
  const [editingReport, setEditingReport] = useState<any | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [editTag, setEditTag] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editEvidence, setEditEvidence] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const TAG_OPTIONS = ['', 'Mayor', 'Commissioner', 'Municipal', 'Water Department', 'Fire Department', 'Police Department'];

  const openEditor = (report: any) => {
    setEditingReport(report);
    setEditDesc(report.description || '');
    setEditTag(report.tag || '');
    setEditCategory(report.category || '');
    setEditEvidence(report.evidence || []);
  };

  const handleSaveEdit = async () => {
    if (!editingReport) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'issues', editingReport.id), {
        description: editDesc,
        title: editDesc.slice(0, 50) + (editDesc.length > 50 ? '...' : ''),
        tag: editTag,
        category: editCategory,
        evidence: editEvidence,
        updatedAt: new Date().toISOString()
      });
      setEditingReport(null);
    } catch (err) {
      console.error('Failed to update report:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReport = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'issues', id));
      setConfirmDelete(null);
    } catch (err) {
      console.error('Failed to delete report:', err);
    }
  };

  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const raw = event.target?.result as string;
      try {
        const compressed = await compressImage(raw, 600, 0.5);
        setEditEvidence(prev => [...prev, compressed]);
      } catch {
        setEditEvidence(prev => [...prev, raw]);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (stats) {
      const prevPoints = points;
      setPoints(stats.points);
      
      if (stats.points >= 500 && prevPoints < 500) {
        setShowNotification('New Level Unlocked!');
      } else if (stats.points >= 1500 && prevPoints < 1500) {
        setShowNotification('Silver Rank Reached!');
      }
    }
  }, [stats]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] as const }
    }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-warm-cream pb-24 overflow-x-hidden"
      style={{ fontFamily: '"DM Sans", "Inter", sans-serif' }}
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 pt-36 space-y-16 relative z-10">
        
        {/* ─── Hero / Header ─── */}
        <motion.div variants={itemVariants} className="relative">
          {/* Floating doodles */}
          <DoodleStar className="absolute -top-6 right-12 text-warm-coral rotate-12" />
          <DoodleSparkle className="absolute top-2 right-0 text-warm-gold" />
          <DoodleHeart className="absolute -top-4 right-36 text-warm-sage" />
          <DoodleLeaf className="absolute top-16 -left-4 text-warm-sage rotate-[-20deg]" />

          <div className="space-y-4">
            <p className="text-warm-brown-light text-sm tracking-wide">Welcome back — here's how you're doing</p>
            <h1 
              className="text-5xl md:text-7xl text-warm-brown leading-[1.1] italic"
              style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
            >
              Your Journey
            </h1>
            <SquigglyLine className="text-warm-coral mt-1" />
          </div>

          {/* Stat Cards */}
          <div className="flex flex-wrap gap-5 mt-10">
            {/* Points Card */}
            <motion.div 
              whileHover={{ y: -4 }}
              className="flex-1 min-w-[220px] p-7 rounded-3xl bg-warm-sage-light/60 border border-warm-sage/20 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🌟</span>
                <span className="text-warm-brown-light text-sm">Your Points</span>
              </div>
              <div 
                className="text-4xl text-warm-brown"
                style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
              >
                {(stats?.points || 0).toLocaleString()}
              </div>
              <p className="text-warm-brown-light/70 text-xs mt-2">Keep going, every action counts!</p>
            </motion.div>

            {/* Trust Card */}
            <motion.div 
              whileHover={{ y: -4 }}
              className="flex-1 min-w-[220px] p-7 rounded-3xl bg-warm-blue-light/60 border border-warm-blue/20 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">💙</span>
                <span className="text-warm-brown-light text-sm">Community Trust</span>
              </div>
              <div 
                className="text-4xl text-warm-brown"
                style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
              >
                High
              </div>
              <p className="text-warm-brown-light/70 text-xs mt-2">People trust your reports</p>
            </motion.div>

            {/* Streak Card */}
            <motion.div 
              whileHover={{ y: -4 }}
              className="flex-1 min-w-[220px] p-7 rounded-3xl bg-warm-peach/50 border border-warm-coral/15 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🔥</span>
                <span className="text-warm-brown-light text-sm">Active Streak</span>
              </div>
              <div 
                className="text-4xl text-warm-brown"
                style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
              >
                {stats?.streak || 0} days
              </div>
              <p className="text-warm-brown-light/70 text-xs mt-2">Stay consistent!</p>
            </motion.div>
          </div>
        </motion.div>

        {/* ─── Map & Leaderboard Row ─── */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          
          {/* Impact Map */}
          <motion.div variants={itemVariants} className="xl:col-span-8 space-y-5">
            <div className="flex items-end justify-between">
              <div className="space-y-1">
                <h2 
                  className="text-3xl md:text-4xl text-warm-brown italic"
                  style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                >
                  Where you've helped 🗺️
                </h2>
                <p className="text-warm-brown-light text-sm">Your impact across Vadodara</p>
              </div>
              <button 
                onClick={() => setShowFullMap(true)}
                className="px-5 py-2.5 bg-warm-brown text-warm-cream rounded-full text-sm font-medium hover:bg-warm-brown/90 transition-all shadow-sm"
              >
                See full map →
              </button>
            </div>
            
            <div className="h-[420px] rounded-3xl overflow-hidden shadow-md border-2 border-warm-peach relative group bg-warm-cream-deep isolate z-0">
               <div className="absolute inset-0 -z-10">
                 <CommunityMap isFullPage={false} filterUserId="antigravityxchinmay@gmail.com" onClose={() => {}} />
               </div>
               <div className="absolute bottom-5 left-5 z-10 bg-white/90 backdrop-blur-sm border border-warm-peach p-4 rounded-2xl shadow-sm">
                 <div className="text-warm-brown-light text-xs font-medium mb-2">Map legend</div>
                 <div className="flex gap-5">
                    <div className="flex items-center gap-2">
                       <div className="w-3 h-3 rounded-full bg-warm-coral" />
                       <span className="text-xs text-warm-brown-light">Your reports</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="w-3 h-3 rounded-full bg-warm-gold" />
                       <span className="text-xs text-warm-brown-light">Recent activity</span>
                    </div>
                 </div>
               </div>
            </div>
          </motion.div>

          {/* Leaderboard */}
          <motion.div variants={itemVariants} className="xl:col-span-4 space-y-5 z-10">
            <div className="space-y-1">
              <h2 
                className="text-3xl md:text-4xl text-warm-brown italic"
                style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
              >
                Top helpers ✨
              </h2>
              <p className="text-warm-brown-light text-sm">The most active citizens this month</p>
            </div>
             
            <div className="space-y-3">
              {[
                { name: 'Arjun V.', resonance: 12900, tier: 'Top Contributor', emoji: '🥇', bg: 'bg-warm-gold-light/70' },
                { name: 'Vikram S.', resonance: 11200, tier: 'Local Hero', emoji: '🥈', bg: 'bg-warm-blue-light/50' },
                { name: 'Priya I.', resonance: 9800, tier: 'Active Helper', emoji: '🥉', bg: 'bg-warm-peach/40' },
                { name: 'You', resonance: points, tier: stats?.rank || 'Explorer', emoji: '👋', isMe: true, bg: 'bg-warm-sage-light/50' }
              ].map((user, i) => (
                <motion.div 
                  key={user.name} 
                  whileHover={{ x: 4 }}
                  className={`p-5 rounded-2xl border shadow-sm flex items-center justify-between transition-all duration-300 cursor-default ${
                    user.isMe 
                      ? 'bg-warm-sage-light/60 border-warm-sage/25' 
                      : 'bg-white/70 border-warm-peach/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{user.emoji}</span>
                    <div>
                      <div className="font-semibold text-warm-brown text-[15px]">
                        {user.name}
                        {user.isMe && <span className="text-warm-sage ml-2 text-xs font-medium">(that's you!)</span>}
                      </div>
                      <div className="text-xs text-warm-brown-light">{user.tier}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div 
                      className="text-lg text-warm-brown font-semibold"
                      style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                    >
                      {user.resonance.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-warm-brown-light">points</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ─── Section Divider ─── */}
        <WaveDivider className="text-warm-brown" />

        {/* ─── Challenges & Rewards ─── */}
        <div className="flex flex-col gap-20 w-full">
          <motion.div variants={itemVariants} className="w-full">
            <CivicChallenges 
              reportCount={userReports.length} 
              verificationCount={stats?.verificationCount || 0} 
              onAction={onNavigate}
            />
          </motion.div>

          {/* Another wave divider */}
          <WaveDivider className="text-warm-sage" />

          <motion.div variants={itemVariants} className="w-full">
            <RewardMatrix points={points} />
          </motion.div>
        </div>

        {/* ─── Section Divider ─── */}
        <WaveDivider className="text-warm-coral" />

        {/* ─── My Contributions 🌿 ─── */}
        <motion.div variants={itemVariants} className="w-full space-y-8">
          <div className="relative">
            <DoodleLeaf className="absolute -top-4 right-8 text-warm-sage rotate-[15deg]" />
            <DoodleStar className="absolute -top-6 right-24 text-warm-gold" />
            <h2 
              className="text-4xl md:text-5xl text-warm-brown italic"
              style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
            >
              My Contributions 🌿
            </h2>
            <p className="text-warm-brown-light text-sm mt-2">All the reports you've submitted — edit or remove anytime</p>
          </div>

          {userReports.length === 0 ? (
            <div className="p-12 rounded-3xl bg-warm-cream-deep border-2 border-dashed border-warm-peach text-center space-y-4">
              <span className="text-5xl">📋</span>
              <p className="text-warm-brown-light text-lg">You haven't submitted any reports yet.</p>
              <p className="text-warm-brown-light/60 text-sm">Head to Copilot to file your first complaint!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userReports.map((report: any, idx: number) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="p-6 rounded-3xl bg-white border border-warm-peach/40 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
                >
                  {/* Subtle corner decoration */}
                  <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-warm-peach/10" />

                  <div className="flex gap-4 relative z-10">
                    {/* Thumbnail */}
                    {report.evidence?.[0] ? (
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border border-warm-peach/30 shrink-0">
                        <img src={report.evidence[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-warm-cream-deep border border-warm-peach/30 flex items-center justify-center shrink-0">
                        <span className="text-2xl">📸</span>
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <h4 className="text-base font-semibold text-warm-brown truncate leading-tight">
                        {report.description?.slice(0, 60) || 'Untitled Report'}
                        {(report.description?.length || 0) > 60 ? '...' : ''}
                      </h4>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-warm-brown-light/70 bg-warm-cream-deep px-2.5 py-1 rounded-full">
                          <Clock size={10} /> {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : 'Recent'}
                        </span>
                        {report.category && (
                          <span className="text-[10px] font-semibold text-warm-coral bg-warm-peach/40 px-2.5 py-1 rounded-full">
                            {report.category}
                          </span>
                        )}
                        {report.tag && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-warm-brown px-2.5 py-1 rounded-full">
                            <Tag size={9} /> {report.tag}
                          </span>
                        )}
                      </div>
                      {report.location?.address && (
                        <p className="text-[11px] text-warm-brown-light/50 flex items-center gap-1 truncate">
                          <MapPin size={10} /> {report.location.address}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-4 pt-4 border-t border-warm-peach/20 relative z-10">
                    <button
                      onClick={() => openEditor(report)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-warm-sage-light/80 text-warm-brown text-xs font-semibold hover:bg-warm-sage-light transition-all active:scale-[0.97]"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      onClick={() => setConfirmDelete(report.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-50 text-red-500 text-xs font-semibold hover:bg-red-100 transition-all active:scale-[0.97]"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

      </div>

      {/* ─── Modals ─── */}
      <AnimatePresence>
        {showFullMap && (
          <CommunityMap 
            onClose={() => setShowFullMap(false)} 
            isFullPage={true} 
            title="City Help Map"
            subtitle="Full View of All Community Reports"
          />
        )}

        {/* ─── Edit Report Modal ─── */}
        {editingReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 bg-warm-brown/40 backdrop-blur-sm"
            onClick={() => setEditingReport(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-warm-cream border-2 border-warm-peach rounded-[2rem] shadow-2xl p-8 md:p-10 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6"
              style={{ fontFamily: '"DM Sans", sans-serif' }}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 
                    className="text-3xl text-warm-brown italic"
                    style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                  >
                    Edit Report ✏️
                  </h3>
                  <p className="text-warm-brown-light/70 text-sm mt-1">Update your complaint details below</p>
                </div>
                <button 
                  onClick={() => setEditingReport(null)}
                  className="p-3 rounded-2xl bg-warm-peach/30 text-warm-brown hover:bg-warm-peach/50 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-warm-brown-light uppercase tracking-wide">Description</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full h-32 p-4 rounded-2xl bg-white border-2 border-warm-peach/30 text-warm-brown font-medium resize-none focus:outline-none focus:border-warm-coral/50 transition-colors"
                  placeholder="Describe the issue..."
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-warm-brown-light uppercase tracking-wide">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-white border-2 border-warm-peach/30 text-warm-brown font-medium focus:outline-none focus:border-warm-coral/50 transition-colors cursor-pointer"
                >
                  <option value="">Select category</option>
                  <option value="Roads & Potholes">Roads & Potholes</option>
                  <option value="Street Lights">Street Lights</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Garbage & Waste">Garbage & Waste</option>
                  <option value="Public Safety">Public Safety</option>
                  <option value="Noise Pollution">Noise Pollution</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Authority Tag */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-warm-brown-light uppercase tracking-wide flex items-center gap-1.5">
                  <Tag size={12} /> Tag Authority
                </label>
                <select
                  value={editTag}
                  onChange={(e) => setEditTag(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-white border-2 border-warm-peach/30 text-warm-brown font-medium focus:outline-none focus:border-warm-coral/50 transition-colors cursor-pointer"
                >
                  {TAG_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt || 'No authority tagged'}</option>
                  ))}
                </select>
              </div>

              {/* Evidence Images */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-warm-brown-light uppercase tracking-wide">Evidence Photos</label>
                <div className="flex flex-wrap gap-3">
                  {editEvidence.map((img, i) => (
                    <div key={i} className="relative group/img w-24 h-24 rounded-2xl overflow-hidden border-2 border-warm-peach/30">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => setEditEvidence(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute inset-0 bg-red-500/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        <Trash2 size={18} className="text-white" />
                      </button>
                    </div>
                  ))}
                  <label className="w-24 h-24 rounded-2xl border-2 border-dashed border-warm-peach/50 flex flex-col items-center justify-center cursor-pointer hover:bg-warm-peach/10 transition-colors">
                    <ImagePlus size={20} className="text-warm-brown-light/50" />
                    <span className="text-[9px] text-warm-brown-light/50 mt-1">Add</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleEditImageUpload} />
                  </label>
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={handleSaveEdit}
                disabled={isSaving}
                className="w-full py-4 bg-warm-coral text-white rounded-2xl font-semibold text-sm hover:bg-warm-coral/90 transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSaving ? (
                  <span className="animate-pulse">Saving changes...</span>
                ) : (
                  <><Save size={16} /> Save Changes</>
                )}
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* ─── Delete Confirmation Modal ─── */}
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-warm-brown/40 backdrop-blur-sm"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-warm-cream border-2 border-red-200 rounded-3xl shadow-xl p-10 max-w-md w-full text-center space-y-6"
              style={{ fontFamily: '"DM Sans", sans-serif' }}
            >
              <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto">
                <Trash2 size={32} className="text-red-400" />
              </div>
              <div className="space-y-2">
                <h3 
                  className="text-3xl text-warm-brown italic"
                  style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                >
                  Remove this report?
                </h3>
                <p className="text-warm-brown-light text-sm">This action cannot be undone. The report will be permanently deleted from the system.</p>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 py-4 bg-warm-cream-deep text-warm-brown rounded-2xl font-semibold text-sm hover:bg-warm-peach/30 transition-all"
                >
                  Keep it
                </button>
                <button 
                  onClick={() => handleDeleteReport(confirmDelete)}
                  className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-semibold text-sm hover:bg-red-600 transition-all active:scale-[0.97]"
                >
                  Yes, remove
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showNotification && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-warm-brown/30 backdrop-blur-sm"
          >
            <div 
              className="bg-warm-cream border-2 border-warm-peach rounded-3xl shadow-xl p-12 max-w-lg w-full text-center space-y-6"
              style={{ fontFamily: '"DM Sans", sans-serif' }}
            >
              <div className="w-20 h-20 rounded-full bg-warm-gold-light flex items-center justify-center mx-auto">
                <span className="text-4xl">🎉</span>
              </div>
              <div className="space-y-3">
                <h3 
                  className="text-4xl text-warm-brown italic"
                  style={{ fontFamily: '"DM Serif Display", Georgia, serif' }}
                >
                  Nice work!
                </h3>
                <p className="text-lg text-warm-brown-light">{showNotification}</p>
              </div>
              <button 
                onClick={() => setShowNotification(null)}
                className="w-full py-4 bg-warm-coral text-white rounded-2xl font-semibold text-base hover:bg-warm-coral/90 transition-all shadow-sm active:scale-[0.98]"
              >
                Awesome, thanks! 🙌
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
