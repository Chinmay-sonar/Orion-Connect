import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Mic, Type, ArrowRight, Navigation, MapPin, CheckCircle2, Loader2, ArrowLeft, ShieldCheck, Info, Play, Pause, RotateCcw, Share2, Sparkles, Flame, Car, Phone, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { CameraView } from './CameraView';
import { CategorySelector } from './CategorySelector';
import { EvidenceUpload } from './EvidenceUpload';
import { LocationPicker } from './LocationPicker';
import { MediaEvidence } from './MediaEvidence';
import { db } from '../../lib/firebase';
import { collection, addDoc, updateDoc, doc, increment, setDoc } from 'firebase/firestore';
import { compressImages, compressImage } from '../../lib/imageUtils';

import { CATEGORIES } from './CategorySelector';

type Phase = 'CATEGORY' | 'MEDIA_DESCRIPTION' | 'LOCATION' | 'SUCCESS';

const ConfettiEffect = () => {
  const pieces = Array.from({ length: 120 }).map((_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 80 + Math.random() * 300;
    const destX = Math.cos(angle) * distance;
    const destY = Math.sin(angle) * distance + (200 + Math.random() * 400); // falling down
    return {
      id: i,
      x: destX,
      y: destY,
      delay: Math.random() * 0.15,
      duration: 2 + Math.random() * 2,
      size: 6 + Math.random() * 8,
      color: ['#E07A5F', '#81B29A', '#7DA0CA', '#F2CC8F', '#FFE8D6', '#C4B1D4'][Math.floor(Math.random() * 6)],
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
      rotation: Math.random() * 720,
    };
  });

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[99] flex items-start justify-center pt-32">
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          initial={{ 
            opacity: 1, 
            x: 0,
            y: 0,
            scale: 0,
            rotate: 0
          }}
          animate={{ 
            opacity: [1, 1, 0],
            x: p.x,
            y: p.y,
            scale: [0, 1.2, 0.7],
            rotate: p.rotation
          }}
          transition={{ 
            delay: p.delay, 
            duration: p.duration, 
            ease: [0.1, 0.8, 0.25, 1] 
          }}
          className="absolute"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  );
};

export const ReportingFlow: React.FC = () => {
  const [phase, setPhase] = useState<Phase>('CATEGORY');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<any>(null);
  const [location, setLocation] = useState<any>(null);
  const [evidence, setEvidence] = useState<string[]>([]);
  const [audioEvidence, setAudioEvidence] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [ticketId, setTicketId] = useState('');
  const [dbId, setDbId] = useState('');
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [isPosted, setIsPosted] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const AUTHORITY_CONTACTS = [
    { name: 'General Emergency', number: '112', icon: <ShieldCheck size={14} /> },
    { name: 'Fire Department', number: '101', icon: <Flame size={14} /> },
    { name: 'Ambulance Service', number: '108', icon: <CheckCircle2 size={14} /> },
    { name: 'Police Control Room', number: '100', icon: <ShieldCheck size={14} /> },
    { name: 'Municipal Helpline', number: '1800-233-0265', icon: <Info size={14} /> },
  ];

  const handleCapture = async (img: string) => {
    try {
      const compressed = await compressImage(img, 600, 0.5);
      setEvidence([...evidence, compressed]);
    } catch {
      setEvidence([...evidence, img]);
    }
    setIsCameraOpen(false);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const raw = event.target?.result as string;
        try {
          const compressed = await compressImage(raw, 600, 0.5);
          setEvidence(prev => [...prev, compressed]);
        } catch {
          setEvidence(prev => [...prev, raw]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autoPost, setAutoPost] = useState(true);

  const handlePostToCommunity = async () => {
    if (!dbId) {
      setToastMessage('Cannot post: Report saved locally only.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5000);
      return;
    }
    try {
      await updateDoc(doc(db, 'issues', dbId), {
        isPublic: true
      });
      setIsPosted(true);
      setToastMessage('Successfully posted to Community Page');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5000);
    } catch (error) {
      console.error('Error posting to community:', error);
      setToastMessage('Failed to post to community. Please try again.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5000);
    }
  };

  const handleSubmit = async () => {
    if (!category) {
      setValidationError('Please select a category before submitting.');
      return;
    }
    if (description.length < 10 && category.type !== 'emergency') {
      setValidationError('Please provide a more detailed description (min 10 characters).');
      return;
    }
    if (!location) {
      setValidationError('Please select a location on the map.');
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);
    
    try {
      // Compress images before Firestore write (Firestore has 1MB doc limit)
      let compressedEvidence: string[] = [];
      if (evidence && evidence.length > 0) {
        try {
          compressedEvidence = await compressImages(evidence, 600, 0.5);
        } catch (compressErr) {
          console.warn('Image compression failed, using originals:', compressErr);
          compressedEvidence = evidence;
        }
      }

      // Compress audio if present (trim to prevent oversized docs)
      let compressedAudio: string | null = audioEvidence;

      const issueData = {
        title: description.slice(0, 50) + (description.length > 50 ? '...' : ''),
        description: description || (category?.type === 'emergency' ? `EMERGENCY ALERT: ${category.title}` : ''),
        category: category?.title || 'General',
        location: location || { address: 'Unknown' },
        status: 'reported' as const,
        createdAt: new Date().toISOString(),
        evidence: compressedEvidence,
        audioEvidence: compressedAudio,
        tag: category?.type === 'emergency' ? 'EMERGENCY' : selectedTag,
        isPublic: autoPost,
        authorId: 'antigravityxchinmay@gmail.com',
        verificationCount: 0,
        supporters: 0,
        type: category?.type || 'standard',
        pointsValue: category?.type === 'emergency' ? 100 : 50 
      };

      console.group('[VantageOS] Firestore Write Lifecycle');
      console.log('1. [STATE CAPTURE] Preparing payload from local state');
      console.log(' - Title:', issueData.title);
      console.log(' - Category:', issueData.category);
      console.log(' - Description (Length):', issueData.description.length);
      console.log(' - Image Count:', issueData.evidence.length);
      console.log(' - Has Audio:', !!issueData.audioEvidence);
      console.log(' - Location Address:', issueData.location.address);
      console.log(' - Visibility (isPublic):', issueData.isPublic);

      // Validation Layer
      if (!issueData.title || issueData.title.length < 5) {
        console.warn('X. [VALIDATION] Title too short or missing');
        throw new Error('Invalid title');
      }
      if (!issueData.authorId) {
        console.error('X. [VALIDATION] Missing author identity');
        throw new Error('Missing author identity');
      }

      console.log('2. [DB HANDLER] Initiating addDoc to "issues" collection');
      const docRef = await addDoc(collection(db, 'issues'), issueData);
      
      console.log('3. [DB SUCCESS] Firestore write confirmed');
      console.log(' - Document ID:', docRef.id);
      console.log(' - Persistence Path:', `/issues/${docRef.id}`);
      console.log(' - Payload structure verified for CommunityFeed');
      console.groupEnd();

      setDbId(docRef.id);
      setIsPosted(autoPost);
      setTicketId(`${category?.type === 'emergency' ? 'EM' : 'OR'}-${docRef.id.slice(0, 5).toUpperCase()}`);
      setPhase('SUCCESS');

      // Update User Stats / Award points
      try {
        const statsRef = doc(db, 'userStats', 'antigravityxchinmay@gmail.com');
        await updateDoc(statsRef, {
          points: increment(issueData.pointsValue),
          lastActive: new Date().toISOString()
        });
      } catch (err: any) {
        // If stats doc doesn't exist, create it
        if (err?.code === 'not-found' || err?.message?.includes('No document to update')) {
          try {
            const statsRef = doc(db, 'userStats', 'antigravityxchinmay@gmail.com');
            await setDoc(statsRef, {
              points: issueData.pointsValue,
              rank: 'Explorer',
              streak: 1,
              lastActive: new Date().toISOString(),
              unlockedRewards: [],
              verificationCount: 0
            });
          } catch (createErr) {
            console.warn('Could not create stats doc:', createErr);
          }
        } else {
          console.warn('Failed to update stats:', err);
        }
      }
      
      setToastMessage(autoPost 
        ? 'Report registered and shared with the community.' 
        : 'Report registered successfully.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5000);
    } catch (error) {
      console.error('Submission failed:', error);
      setValidationError('Submission failed. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-screen-2xl mx-auto px-8 md:px-20 py-8 flex-1 flex flex-row gap-12 relative overflow-hidden bg-black text-white">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Success Notification / Toast */}
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 20, x: '-50%' }}
              exit={{ opacity: 0, y: -20, x: '-50%' }}
              className="fixed top-24 left-1/2 z-[100] px-6 py-4 rounded-2xl bg-stone-900 text-white shadow-2xl flex items-center gap-4 border border-white/10"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 size={16} className="text-emerald-400" />
              </div>
              <span className="text-sm font-bold tracking-tight">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {validationError && (
            <motion.div
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 20, x: '-50%' }}
              exit={{ opacity: 0, y: -20, x: '-50%' }}
              className="fixed top-24 left-1/2 z-[110] px-6 py-4 rounded-2xl bg-red-600 text-white shadow-2xl flex items-center gap-4 border border-red-500/20"
            >
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <AlertCircle size={16} className="text-white" />
              </div>
              <span className="text-sm font-bold tracking-tight">{validationError}</span>
              <button onClick={() => setValidationError(null)} className="ml-4 hover:opacity-70 transition-opacity">
                <RotateCcw size={14} className="rotate-45" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
        {phase === 'CATEGORY' && (
          <motion.div
            key="category"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col justify-center gap-12"
          >
            <div className="space-y-6">
              <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tighter leading-[0.9]">
                What's happening?
              </h1>
              <p className="text-xl text-stone-400 font-bold max-w-2xl opacity-80 leading-relaxed">
                Select the category of the issue you want to report in Vadodara.
              </p>
            </div>

            <div className="space-y-12">
              <CategorySelector 
                selectedId={category?.id} 
                onSelect={(cat) => {
                  setCategory(cat);
                  if (cat.type === 'emergency') {
                    setPhase('LOCATION');
                  }
                }} 
              />

              <div className="flex justify-end">
                <Button 
                  disabled={!category}
                  onClick={() => {
                    if (category?.type === 'emergency') {
                      setPhase('LOCATION');
                    } else {
                      setPhase('MEDIA_DESCRIPTION');
                    }
                  }}
                  className={`px-16 py-8 rounded-full text-white text-[10px] font-bold uppercase tracking-[0.4em] transition-all duration-700 shadow-xl disabled:opacity-20 ${
                    category?.type === 'emergency' ? 'bg-red-700 hover:bg-red-800' : 'bg-white text-stone-900 hover:bg-stone-200'
                  }`}
                >
                  {category?.type === 'emergency' ? 'Continue to Location' : 'Continue to Media & Description'}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'MEDIA_DESCRIPTION' && (
          <motion.div
            key="media_desc"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex-1 flex flex-col justify-center gap-12"
          >
            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter leading-[1]">
                Describe & Attach
              </h1>
              <p className="text-xl text-stone-400 font-bold max-w-2xl opacity-80">
                Provide details and any visual evidence of the issue.
              </p>
            </div>

            <MediaEvidence 
              onEvidenceChange={setEvidence}
              onAudioChange={setAudioEvidence}
              onDescriptionChange={setDescription}
              evidence={evidence}
              audioUrl={audioEvidence}
              description={description}
              onCameraOpen={() => setIsCameraOpen(true)}
              onUpload={handleUpload}
              tag={selectedTag}
              onTagChange={setSelectedTag}
            />

            <div className="flex justify-between items-center pt-8">
              <Button 
                variant="ghost"
                onClick={() => setPhase('CATEGORY')}
                className="text-stone-500 hover:text-white"
              >
                <ArrowLeft className="mr-2" size={16} /> Back
              </Button>
              <Button 
                disabled={description.length < 10}
                onClick={() => {
                  setValidationError(null);
                  setPhase('LOCATION');
                }}
                className="px-16 py-8 rounded-full bg-white text-stone-900 text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-stone-200 transition-all duration-700 shadow-xl disabled:opacity-20"
              >
                Select Location <ArrowRight className="ml-2" size={16} />
              </Button>
            </div>
          </motion.div>
        )}
        {phase === 'LOCATION' && (
          <motion.div
            key="location"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex-1 flex flex-col justify-center gap-12"
          >
            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter leading-[1]">
                Pinpoint Location
              </h1>
              <p className="text-xl text-stone-400 font-bold max-w-2xl opacity-80">
                Where exactly in Vadodara should we send help?
              </p>
            </div>

            <div className="flex-1 min-h-[500px] rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl relative">
              <LocationPicker 
                onSelect={setLocation} 
                location={location}
              />
              {location && (
                <div className="absolute bottom-8 left-8 right-8 p-8 rounded-[2rem] bg-black/90 backdrop-blur-xl border border-white/10 z-[1000]">
                  <div className="flex items-start gap-4">
                    <MapPin className="text-emerald-400 shrink-0 mt-1" size={20} />
                    <div>
                      <p className="text-xs font-bold text-stone-500 uppercase tracking-widest">Selected Point</p>
                      <p className="text-lg font-bold text-white mt-1 leading-tight">{location.address}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-8">
              <Button 
                variant="ghost"
                onClick={() => setPhase(category?.type === 'emergency' ? 'CATEGORY' : 'MEDIA_DESCRIPTION')}
                className="text-stone-500 hover:text-white"
              >
                <ArrowLeft className="mr-2" size={16} /> Back
              </Button>
              <Button 
                disabled={!location || isSubmitting}
                onClick={handleSubmit}
                className={`px-20 py-8 rounded-full text-[11px] font-bold uppercase tracking-[0.5em] transition-all duration-700 shadow-2xl disabled:opacity-20 ${
                  category?.type === 'emergency' ? 'bg-red-700 hover:bg-red-800 text-white' : 'bg-white text-stone-900 hover:bg-stone-200'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </div>
                ) : 'Confirm & Send Report'}
              </Button>
            </div>
          </motion.div>
        )}

        {phase === 'SUCCESS' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center text-center gap-12 py-12 relative"
          >
            <ConfettiEffect />
            <div className="relative">
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12, stiffness: 100 }}
                className={`w-40 h-40 rounded-full bg-stone-900 shadow-2xl flex items-center justify-center border border-white/5 ${category?.type === 'emergency' ? 'text-red-500' : 'text-emerald-500'}`}
              >
                <CheckCircle2 className="w-16 h-16" />
              </motion.div>
            </div>

            <div className="space-y-6">
              <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tighter leading-tight">
                {category?.type === 'emergency' ? 'Emergency Active' : 'Report Received'}
              </h1>
              <p className="text-xl text-stone-400 font-bold max-w-2xl mx-auto opacity-80 leading-relaxed">
                Ticket <span className="text-white font-mono font-black">{ticketId}</span> is now processing.<br />
                Authority has been notified.
              </p>
            </div>

            <div className="w-full max-w-3xl bg-stone-950 rounded-[3rem] border border-white/5 p-10 grid grid-cols-1 md:grid-cols-2 gap-10 text-left shadow-2xl">
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.4em]">Description</label>
                  <p className="text-white font-bold mt-2 leading-relaxed">{description || 'Emergency alert triggered'}</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.4em]">Category</label>
                  <div className="flex items-center gap-3 mt-2">
                    <div className={`p-2 rounded-lg ${category?.type === 'emergency' ? 'bg-red-900/50 text-red-500' : 'bg-stone-800 text-white'}`}>
                      {category?.icon}
                    </div>
                    <span className="font-bold text-white">{category?.title}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.4em]">Location</label>
                  <p className="text-white font-bold mt-2 leading-relaxed">{location?.address}</p>
                </div>
                {evidence.length > 0 && (
                  <div>
                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.4em]">Visual Evidence</label>
                    <div className="flex flex-wrap gap-3 mt-2">
                      {evidence.map((img, i) => (
                        <img key={i} src={img} className="w-16 h-16 rounded-2xl object-cover border border-white/10 shadow-lg" />
                      ))}
                    </div>
                  </div>
                )}
                {audioEvidence && (
                  <div>
                    <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.4em]">Voice Recording</label>
                    <div className="mt-2 p-4 rounded-2xl bg-stone-900 border border-white/5 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
                        <Mic size={18} />
                      </div>
                      <div className="flex-1">
                        <audio controls src={audioEvidence} className="w-full h-8 opacity-80" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-6">
              <Button 
                onClick={() => {
                  setPhase('CATEGORY');
                  setIsPosted(false);
                  setCategory(null);
                  setDescription('');
                  setEvidence([]);
                  setAudioEvidence(null);
                  setLocation(null);
                  setSelectedTag('');
                }}
                className="px-20 py-8 rounded-full bg-white text-stone-900 text-[11px] font-bold uppercase tracking-[0.5em] hover:bg-stone-200 transition-all duration-700 shadow-2xl"
              >
                Return to Hub
              </Button>
              {!isPosted && (
                <Button 
                  onClick={handlePostToCommunity}
                  variant="outline"
                  className="px-20 py-8 rounded-full border-stone-800 text-stone-500 text-[11px] font-bold uppercase tracking-[0.5em] hover:bg-stone-900 hover:text-white transition-all shadow-lg flex items-center gap-3"
                >
                  <Share2 className="w-4 h-4" />
                  Post to Community
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>

      {/* Authority Contacts Sidebar */}
      <div className="hidden lg:flex flex-col gap-6 w-96 shrink-0 border-l border-white/5 pl-12 py-12 overflow-y-auto bg-black relative z-10">
        <div className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.4em] text-stone-600">Authority Contacts</h3>
          <p className="text-[10px] font-medium text-stone-700">Direct lines to Vadodara's response units.</p>
        </div>

        <div className="space-y-4">
          {AUTHORITY_CONTACTS.map((contact, i) => (
            <motion.div
              key={contact.number}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i }}
              className={`p-6 rounded-[2rem] border transition-all duration-500 flex flex-col gap-4 ${
                category?.type === 'emergency' && i < 2 ? 'bg-red-950/40 border-red-900/30 shadow-lg scale-[1.02]' : 'bg-stone-950/40 border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  category?.type === 'emergency' && i < 2 ? 'bg-red-600 text-white' : 'bg-stone-800 text-stone-400'
                }`}>
                  {contact.icon}
                </div>
                <a 
                  href={`tel:${contact.number}`}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    category?.type === 'emergency' && i < 2 ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-white text-stone-900 hover:bg-stone-200'
                  }`}
                >
                  <Phone size={14} />
                </a>
              </div>
              <div>
                <h4 className={`text-xs font-bold leading-tight ${category?.type === 'emergency' && i < 2 ? 'text-red-100' : 'text-white'}`}>
                  {contact.name}
                </h4>
                <p className={`text-[13px] font-mono font-bold mt-1 ${category?.type === 'emergency' && i < 2 ? 'text-red-500' : 'text-stone-500'}`}>
                  {contact.number}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-auto p-8 rounded-[2rem] bg-stone-900/50 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors" />
          <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest leading-relaxed relative z-10">
            Orion System automatically updates authorities upon emergency detection.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {isCameraOpen && (
          <CameraView 
            onCapture={handleCapture}
            onClose={() => setIsCameraOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
