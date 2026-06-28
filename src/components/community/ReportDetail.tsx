import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, MapPin, ShieldCheck, Users, Clock, AlertTriangle, 
  ExternalLink, MessageSquare, Phone, Mail, Navigation,
  CheckCircle2, Circle, ArrowRight, ChevronLeft, ChevronRight, Send,
  Mic
} from 'lucide-react';
import { Report, WorkflowStage, CitizenUpdate } from './types';
import { getAuthoritiesForCategory } from './utils';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import { db } from '../../lib/firebase';
import { updateDoc, doc, increment } from 'firebase/firestore';

// Fix for default marker icon in Leaflet
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface ReportDetailProps {
  report: Report;
  onClose: () => void;
}

export const ReportDetail: React.FC<ReportDetailProps> = ({ report, onClose }) => {
  const authorities = getAuthoritiesForCategory(report.category);
  const [comments, setComments] = useState<CitizenUpdate[]>(report.updates);
  const [newComment, setNewComment] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasVerified, setHasVerified] = useState(false);
  const [verifications, setVerifications] = useState(report.verificationCount);
  
  const images = (report.evidence && report.evidence.length > 0) ? report.evidence : (report.image ? [report.image] : []);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    console.log('[DEBUG] ReportDetail loaded with audio:', !!report.audioEvidence);
    if (report.audioEvidence) {
       console.log('[DEBUG] Audio string length:', report.audioEvidence.length);
    }
  }, [report]);

  const handleVerify = async () => {
    if (hasVerified || isVerifying) return;
    setIsVerifying(true);
    try {
      // Award points logic here (simulated)
      const userPoints = parseInt(localStorage.getItem('civic_points') || '0');
      localStorage.setItem('civic_points', (userPoints + 5).toString());
      
      // Update Firestore
      await updateDoc(doc(db, 'issues', report.id), {
        verificationCount: increment(1)
      });
      
      setVerifications(prev => prev + 1);
      setHasVerified(true);
    } catch (error) {
      console.error('Verification failed:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveImageIndex(prev => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    const comment: CitizenUpdate = {
      id: Math.random().toString(),
      user: 'You (Citizen)',
      content: newComment,
      time: 'Just now',
      isAuthority: false
    };
    
    const updatedComments = [comment, ...comments];
    setComments(updatedComments);
    setNewComment('');

    try {
      await updateDoc(doc(db, 'issues', report.id), {
        updates: updatedComments
      });
    } catch (error) {
      console.error('Failed to save comment:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 bg-stone-900/40 backdrop-blur-md overflow-hidden"
    >
      <motion.div
        initial={{ y: 100, scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 100, scale: 0.95 }}
        className="w-full h-full max-w-7xl bg-white rounded-[3.5rem] overflow-hidden shadow-[0_80px_160px_-40px_rgba(0,0,0,0.4)] flex flex-col md:flex-row border border-white/5"
      >
        {/* Left Column: Visuals & Narrative */}
        <div className="md:w-[55%] h-[50vh] md:h-auto relative overflow-y-auto custom-scrollbar bg-stone-50 border-r border-stone-100">
          <div className="relative h-[450px] md:h-[550px] overflow-hidden bg-black">
            <AnimatePresence mode="wait">
              <motion.img 
                key={activeImageIndex}
                src={images[activeImageIndex]} 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                alt={report.title} 
                className="w-full h-full object-cover" 
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            
            <div className="absolute top-8 left-8 flex items-center gap-4">
              <button 
                onClick={onClose}
                className="flex items-center gap-3 px-6 py-4 rounded-full bg-black/40 backdrop-blur-xl text-white font-bold text-[10px] uppercase tracking-widest border border-white/10 hover:bg-black/60 transition-all duration-500"
              >
                <X size={16} />
                Close
              </button>
            </div>

            <div className="absolute bottom-10 left-10 right-10">
              <div className="flex items-center gap-3 mb-4">
                <div className={`px-4 py-2 rounded-full border text-[8px] font-black uppercase tracking-[0.2em] ${
                  report.tag === 'EMERGENCY' ? 'bg-red-600 border-red-500 text-white' : 'bg-white/10 border-white/20 text-white'
                }`}>
                  {report.category}
                </div>
                <div className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-[8px] font-bold uppercase tracking-widest">
                  {report.priority} Priority
                </div>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter leading-tight drop-shadow-2xl">
                {report.title}
              </h2>
            </div>

            {/* Carousel Dots */}
            <div className="absolute bottom-8 right-8 flex gap-2">
              {images.map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${i === activeImageIndex ? 'bg-white w-4' : 'bg-white/40'}`} 
                />
              ))}
            </div>
          </div>

          <div className="p-10 space-y-12">
            {/* Incident Description */}
            <section className="space-y-6">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Incident Narrative</h3>
              <p className="text-2xl font-bold text-stone-900 leading-tight tracking-tight">
                {report.description || "No description provided."}
              </p>
              <div className="flex flex-wrap gap-8 pt-4">
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-stone-300" />
                  <span className="text-xs font-bold text-stone-500">{new Date(report.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-stone-300" />
                  <span className="text-xs font-bold text-stone-500">{report.location}</span>
                </div>
              </div>
            </section>

            {/* AI Incident Analysis */}
            <section className="space-y-8 pt-12 border-t border-stone-100">
              <div className="grid grid-cols-2 gap-6">
                <AnalysisCard label="Severity Level" value={report.aiAnalysis.severity} />
                <AnalysisCard label="System Confidence" value={`${report.aiAnalysis.confidence}%`} />
                <AnalysisCard label="Impact Analysis" value={report.aiAnalysis.impact} full />
                <AnalysisCard label="Identified Cause" value={report.aiAnalysis.cause} full />
              </div>
            </section>

            {/* Evidence Gallery */}
            <section className="space-y-8 pt-12 border-t border-stone-100">
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-6">Visual Evidence</h3>
                <div className="grid grid-cols-3 gap-4">
                  {images.map((img, i) => (
                    <div 
                      key={i} 
                      onClick={() => setActiveImageIndex(i)}
                      className={`aspect-square rounded-2xl bg-stone-100 overflow-hidden group cursor-pointer transition-all duration-500 ${i === activeImageIndex ? 'ring-2 ring-stone-900 ring-offset-4' : ''}`}
                    >
                      <img src={img} alt="Evidence" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    </div>
                  ))}
                </div>
              </div>

              {report.audioEvidence && (
                <div className="p-8 rounded-[2.5rem] bg-stone-900 text-white space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg">
                        <Mic size={18} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest">Voice Evidence</span>
                    </div>
                    <span className="text-[8px] font-bold uppercase tracking-widest text-stone-400">Authenticated Audio</span>
                  </div>
                  <audio controls src={report.audioEvidence} className="w-full h-10 opacity-80" />
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Right Column: Workflow & Collaboration */}
        <div className="flex-1 h-full overflow-y-auto custom-scrollbar p-10 md:p-16 space-y-16 bg-white">
          {/* Authority Sidebar in Detail View */}
          <section className="space-y-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Response Units</h3>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 text-white shadow-lg">
                  <CheckCircle2 size={12} />
                  <span className="text-[8px] font-bold uppercase tracking-widest">{report.status}</span>
                </div>
              </div>
              
              <div className="space-y-4">
                {authorities.map((auth, i) => (
                  <div key={i} className="p-8 rounded-[2.5rem] bg-stone-50 border border-stone-100 space-y-6 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xl font-bold text-stone-900 tracking-tight">{auth.name}</p>
                        <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-stone-400 mt-2">Certified Municipal Authority</p>
                      </div>
                      <a href={`tel:${auth.contact}`} className="w-12 h-12 rounded-full bg-stone-900 text-white flex items-center justify-center hover:bg-emerald-600 transition-all shadow-lg">
                        <Phone size={18} />
                      </a>
                    </div>
                    
                    <div className="pt-6 flex items-center justify-between border-t border-stone-200">
                      <div className="flex flex-col gap-1">
                        <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-stone-400">Direct Line</span>
                        <span className="text-sm font-black tracking-wider text-stone-900">{auth.contact}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Verification Section */}
            <div className="p-8 rounded-[2.5rem] bg-stone-900 text-white flex items-center justify-between shadow-2xl">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-emerald-400 backdrop-blur-xl">
                  <ShieldCheck size={28} />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white tracking-tight">Citizen Verification</h4>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-stone-500 mt-1">
                    {verifications} citizens confirmed
                  </p>
                </div>
              </div>
              <button 
                onClick={handleVerify}
                disabled={hasVerified || isVerifying}
                className={`
                  px-8 py-5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-500
                  ${hasVerified 
                    ? 'bg-emerald-500 text-white cursor-default' 
                    : 'bg-white text-stone-900 hover:bg-stone-200 shadow-xl'
                  }
                  flex items-center gap-3
                `}
              >
                {isVerifying ? 'Wait...' : hasVerified ? 'Verified' : 'Confirm'}
              </button>
            </div>

            {/* Map Preview Section */}
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Incident Location</h3>
                <div className="flex items-center gap-2 text-stone-500">
                  <MapPin size={12} />
                  <span className="text-[10px] font-bold tracking-tight">{report.location}</span>
                </div>
              </div>
              <div className="h-[300px] rounded-[2.5rem] overflow-hidden border border-stone-100 shadow-inner relative group">
                <MapContainer 
                  center={[report.coordinates.lat, report.coordinates.lng]} 
                  zoom={16} 
                  style={{ height: '100%', width: '100%' }}
                  zoomControl={false}
                  dragging={false}
                  touchZoom={false}
                  scrollWheelZoom={false}
                  doubleClickZoom={false}
                >
                  <TileLayer
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    attribution='&copy; Esri'
                  />
                  <Marker position={[report.coordinates.lat, report.coordinates.lng]} />
                </MapContainer>
                <div className="absolute inset-0 bg-stone-900/0 group-hover:bg-stone-900/10 transition-all pointer-events-none" />
              </div>
            </section>
          </section>

          {/* Assigned Authority */}
          <section className="space-y-8">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Assigned Authority</h3>
            <div className="grid grid-cols-1 gap-6">
              {authorities.map((auth, i) => (
                <div key={i} className="p-12 rounded-[3rem] bg-stone-900 text-white space-y-8 group transition-all duration-500 hover:shadow-3xl hover:shadow-stone-900/30">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-2xl font-bold text-white tracking-tight">{auth.name}</p>
                      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-stone-500 mt-2">Certified Municipal Authority</p>
                    </div>
                    <div className="flex gap-4">
                      <AuthAction icon={<MessageSquare size={20} />} />
                      <AuthAction icon={<Mail size={20} />} />
                    </div>
                  </div>
                  
                  <button className="w-full py-7 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center gap-6 transition-all duration-500 group/call shadow-[0_20px_40px_-10px_rgba(16,185,129,0.3)]">
                    <Phone size={24} className="transition-transform group-hover/call:scale-110" />
                    <span className="text-[13px] font-bold uppercase tracking-[0.3em]">Direct Connect to Dept</span>
                  </button>
                  
                  <div className="pt-6 flex items-center justify-between border-t border-white/10">
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-bold uppercase tracking-[0.3em] text-stone-500">Official Contact</span>
                      <span className="text-sm font-bold tracking-wider">{auth.contact}</span>
                    </div>
                    <div className="flex items-center gap-3 text-stone-500 hover:text-white transition-colors cursor-pointer group/link">
                      <span className="text-[9px] font-bold uppercase tracking-widest">Portal</span>
                      <ExternalLink size={16} className="group-hover/link:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Citizen Updates */}
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Community Observations</h3>
              <span className="text-[9px] font-bold uppercase tracking-widest text-stone-400">{comments.length} verified updates</span>
            </div>
            <div className="space-y-6">
              <div className="flex gap-4 items-center mb-8">
                <input 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                  placeholder="Share a precise observation for authorities..." 
                  className="flex-1 bg-white border border-stone-200 rounded-full px-10 py-6 text-sm font-bold text-stone-900 focus:ring-2 focus:ring-stone-900 focus:border-stone-900 transition-all duration-500 shadow-sm"
                />
                <button 
                  onClick={handleAddComment}
                  className="p-6 rounded-full bg-stone-900 text-white hover:bg-stone-800 transition-all duration-500 shadow-xl hover:scale-105 active:scale-95"
                >
                  <Send size={24} />
                </button>
              </div>

              <div className="space-y-6 max-h-[600px] overflow-y-auto pr-4 scrollbar-hide">
                <AnimatePresence initial={false}>
                  {comments.map((update) => (
                    <motion.div 
                      key={update.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-8 rounded-[2rem] shadow-sm transition-all duration-500 ${update.isAuthority ? 'bg-stone-900 text-white' : 'bg-white border border-stone-100 hover:border-stone-200'}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          {update.isAuthority && <ShieldCheck size={14} className="text-emerald-400" />}
                          <p className={`text-[10px] font-bold uppercase tracking-widest ${update.isAuthority ? 'text-white' : 'text-stone-900'}`}>
                            {update.user}
                          </p>
                        </div>
                        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{update.time}</p>
                      </div>
                      <p className={`text-base font-bold leading-relaxed ${update.isAuthority ? 'text-stone-100' : 'text-stone-600'}`}>
                        "{update.content}"
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </div>
      </motion.div>
    </motion.div>
  );
};

const TimelinePoint = ({ label, status, time }: { label: string, status: 'completed' | 'current' | 'pending', time?: string }) => (
  <div className="flex items-start gap-8 relative z-10">
    <div className={`
      w-8 h-8 rounded-full flex items-center justify-center border-2 bg-white transition-all duration-700
      ${status === 'completed' ? 'border-emerald-500 text-emerald-500 shadow-sm' : 
        status === 'current' ? 'border-stone-900 bg-stone-900 text-white shadow-xl scale-110' : 
        'border-stone-100 text-stone-200'}
    `}>
      {status === 'completed' ? <CheckCircle2 size={16} /> : <Circle size={16} />}
    </div>
    <div className="pt-1">
      <p className={`text-sm font-bold tracking-tight ${status === 'pending' ? 'text-stone-300' : 'text-stone-900'}`}>
        {label}
      </p>
      {time && (
        <p className="text-[9px] font-bold uppercase tracking-widest text-stone-400 mt-1">{time}</p>
      )}
    </div>
  </div>
);

const AnalysisCard = ({ label, value, full }: { label: string, value: string, full?: boolean }) => (
  <div className={`p-6 rounded-2xl bg-[#fdfcfb] border border-stone-100/50 ${full ? 'col-span-2' : ''}`}>
    <p className="text-[8px] font-bold uppercase tracking-widest text-stone-400 mb-1">{label}</p>
    <p className="text-base font-semibold text-stone-900 tracking-tight">{value}</p>
  </div>
);

const AuthAction = ({ icon }: { icon: React.ReactNode }) => (
  <button className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-500">
    {icon}
  </button>
);
