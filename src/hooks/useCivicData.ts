import { useState, useEffect } from 'react';
import { doc, onSnapshot, collection, query, where, QuerySnapshot, DocumentData } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface UserStats {
  points: number;
  rank: string;
  streak: number;
  lastActive: string;
  unlockedRewards: string[];
  verificationCount: number;
}

export const useCivicData = (userId: string = 'antigravityxchinmay@gmail.com') => {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [userReports, setUserReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    // Listen to User Stats
    const statsRef = doc(db, 'userStats', userId);
    const unsubscribeStats = onSnapshot(statsRef, (docSnap) => {
      if (docSnap.exists()) {
        setStats(docSnap.data() as UserStats);
      } else {
        // Initialize if not found
        setStats({
          points: 0,
          rank: 'Initiate',
          streak: 0,
          lastActive: new Date().toISOString(),
          unlockedRewards: [],
          verificationCount: 0
        });
      }
      setLoading(false);
    });

    // Listen to User's Reports
    const reportsQuery = query(
      collection(db, 'issues'),
      where('authorId', '==', userId)
    );
    const unsubscribeReports = onSnapshot(reportsQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      const reports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUserReports(reports);
    });

    return () => {
      unsubscribeStats();
      unsubscribeReports();
    };
  }, [userId]);

  return { stats, userReports, loading };
};
