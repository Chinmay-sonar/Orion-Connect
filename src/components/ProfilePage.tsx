import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Camera, Save, Phone, Mail, User, ShieldCheck } from 'lucide-react';
import { db, storage } from '../lib/firebase';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { compressImage } from '../lib/imageUtils';

interface ProfilePageProps {
  userEmail: string;
  onClose: () => void;
  onProfileUpdate?: () => void;
}

export const ProfilePage = ({ userEmail, onClose, onProfileUpdate }: ProfilePageProps) => {
  const [profile, setProfile] = useState({
    name: 'User',
    email: userEmail,
    phone: '',
    photoUrl: 'https://i.postimg.cc/XNzC1jrW/past-forward-1990s.png'
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const docRef = doc(db, 'users', userEmail);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfile(prev => ({
          ...prev,
          name: data.name || 'User',
          phone: data.phone || '',
          photoUrl: data.photoUrl || prev.photoUrl
        }));
      }
    };
    fetchProfile();
  }, [userEmail]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProfile(prev => ({ ...prev, photoUrl: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let finalPhotoUrl = profile.photoUrl;

      // If a new file was selected, upload it to Firebase Storage
      if (selectedFile) {
        try {
          const storageRef = ref(storage, `profiles/${userEmail}/${selectedFile.name}`);
          const snapshot = await uploadBytes(storageRef, selectedFile);
          finalPhotoUrl = await getDownloadURL(snapshot.ref);
        } catch (storageErr) {
          console.warn('Firebase Storage failed or permission denied. Storing compressed base64 in Firestore instead:', storageErr);
          try {
            // Compress avatar to 150px width, 60% quality (~8-12KB) to stay within Firestore document limits
            finalPhotoUrl = await compressImage(profile.photoUrl, 150, 0.6);
          } catch (compressErr) {
            console.error('Image compression failed:', compressErr);
          }
        }
      } else if (profile.photoUrl.startsWith('data:')) {
        try {
          finalPhotoUrl = await compressImage(profile.photoUrl, 150, 0.6);
        } catch (compressErr) {
          console.error('Image compression failed:', compressErr);
        }
      }

      const docRef = doc(db, 'users', userEmail);
      const docSnap = await getDoc(docRef);

      const profileData = {
        name: profile.name,
        phone: profile.phone,
        photoUrl: finalPhotoUrl,
        email: userEmail,
        updatedAt: new Date().toISOString()
      };

      if (docSnap.exists()) {
        await updateDoc(docRef, profileData);
      } else {
        await setDoc(docRef, {
          ...profileData,
          createdAt: new Date().toISOString()
        });
      }

      setProfile(prev => ({ ...prev, photoUrl: finalPhotoUrl }));
      setShowSuccess(true);
      if (onProfileUpdate) onProfileUpdate();
      setTimeout(() => setShowSuccess(false), 3000);
      setSelectedFile(null);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[600] bg-white flex flex-col font-sans"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*"
      />
      {/* Header */}
      <header className="px-8 py-6 border-b-2 border-black flex items-center justify-between bg-white">
        <div className="flex items-center gap-4">
          <div className="w-10 h-1 bg-black" />
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">Profile Settings</h1>
        </div>
        <button 
          onClick={onClose}
          className="p-3 rounded-2xl border-2 border-black hover:bg-black hover:text-white transition-all shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
        >
          <X size={24} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-8 md:p-16 max-w-4xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
          {/* Avatar Section */}
          <div className="md:col-span-4 flex flex-col items-center gap-8">
            <div className="relative group">
              <div className="w-48 h-48 rounded-[3rem] border-4 border-black overflow-hidden shadow-[12px_12px_0_0_rgba(0,0,0,1)] bg-stone-100">
                <img 
                  src={profile.photoUrl} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-4 -right-4 p-4 bg-neo-yellow border-2 border-black rounded-2xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-transform"
              >
                <Camera size={24} className="text-black" />
              </button>
            </div>
            <div className="text-center space-y-2">
              <div className="flex items-center gap-2 justify-center text-neo-pink">
                <ShieldCheck size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest font-mono">Official Member</span>
              </div>
              <p className="text-xs text-black/40 font-mono italic uppercase tracking-tighter">Verified Account</p>
            </div>
          </div>

          {/* Form Section */}
          <div className="md:col-span-8 space-y-10">
            <div className="grid grid-cols-1 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 font-mono flex items-center gap-2">
                  <User size={12} /> Full Name
                </label>
                <input 
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-5 rounded-2xl border-2 border-black bg-white text-lg font-bold italic focus:ring-0 focus:border-neo-mint transition-all shadow-[6px_6px_0_0_rgba(0,0,0,0.05)]"
                  placeholder="Enter your name"
                />
              </div>

              <div className="space-y-3 opacity-60">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 font-mono flex items-center gap-2">
                  <Mail size={12} /> Email Address
                </label>
                <input 
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full p-5 rounded-2xl border-2 border-black bg-stone-50 text-lg font-bold italic cursor-not-allowed"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 font-mono flex items-center gap-2">
                  <Phone size={12} /> Mobile Number
                </label>
                <input 
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full p-5 rounded-2xl border-2 border-black bg-white text-lg font-bold italic focus:ring-0 focus:border-neo-mint transition-all shadow-[6px_6px_0_0_rgba(0,0,0,0.05)]"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
            </div>

            <div className="pt-8">
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="w-full py-6 bg-black text-white rounded-2xl text-xs font-black uppercase tracking-[0.4em] shadow-[8px_8px_0_0_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group"
              >
                {isSaving ? (
                  <span className="animate-pulse">Synchronizing...</span>
                ) : (
                  <>
                    <Save size={18} className="group-hover:rotate-12 transition-transform" />
                    Save Profile
                  </>
                )}
              </button>
            </div>

            <AnimatePresence>
              {showSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="p-4 bg-neo-mint border-2 border-black rounded-xl text-[10px] font-black uppercase tracking-widest text-center"
                >
                  Profile successfully updated in cloud storage
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
