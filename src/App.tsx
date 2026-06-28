import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import { CopilotPage } from './components/CopilotPage';
import { CommunityPage } from './components/CommunityPage';
import { MapsPage } from './components/MapsPage';
import { GamifyPage } from './components/GamifyPage';
import { ProfilePage } from './components/ProfilePage';
import { Navbar } from './components/common/Navbar';
import { db } from './lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export type Page = 'landing' | 'copilot' | 'community' | 'maps' | 'gamify' | 'profile';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [userProfile, setUserProfile] = useState<{ photoUrl?: string } | null>(null);
  const userEmail = 'antigravityxchinmay@gmail.com';

  useEffect(() => {
    const docRef = doc(db, 'users', userEmail);
    const unsubscribe = onSnapshot(docRef, 
      (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data());
        }
      },
      (error) => {
        if (error.code === 'unavailable' || error.message.includes('offline')) {
          console.warn('[VantageOS] Syncing: Network unavailable. Using cached profile data.');
        } else {
          console.error('[VantageOS] Profile sync error:', error);
        }
      }
    );
    return () => unsubscribe();
  }, [userEmail]);

  const onNavigate = (page: Page) => setCurrentPage(page);

  return (
    <div className="bg-cream min-h-screen">
      {currentPage !== 'profile' && (
        <Navbar 
          currentPage={currentPage}
          onNavigate={onNavigate}
          onOpenProfile={() => setCurrentPage('profile')}
          onStartReporting={() => setCurrentPage('copilot')}
          userPhotoUrl={userProfile?.photoUrl}
        />
      )}
      
      {currentPage === 'landing' && (
        <LandingPage 
          onStartReporting={() => setCurrentPage('copilot')}
          onNavigate={onNavigate}
        />
      )}
      {currentPage === 'copilot' && (
        <CopilotPage onNavigate={onNavigate} />
      )}
      {currentPage === 'community' && (
        <CommunityPage onNavigate={onNavigate} />
      )}
      {currentPage === 'maps' && (
        <MapsPage onNavigate={onNavigate} />
      )}
      {currentPage === 'gamify' && (
        <GamifyPage 
          onNavigate={onNavigate} 
          onOpenProfile={() => setCurrentPage('profile')}
        />
      )}
      {currentPage === 'profile' && (
        <ProfilePage 
          userEmail={userEmail} 
          onClose={() => setCurrentPage('gamify')} 
        />
      )}
    </div>
  );
}
