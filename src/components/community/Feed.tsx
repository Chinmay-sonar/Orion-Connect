import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { ReportCard } from './ReportCard';
import { Report, ReportCategory, ReportStatus, ReportPriority } from './types';

export const MOCK_REPORTS: Report[] = [
  {
    id: '1',
    citizen: 'Arjun Mehta',
    image: 'https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=2670',
    title: 'Severe Pothole Cluster',
    location: 'Alkapuri Circle, Vadodara',
    coordinates: { lat: 22.31, lng: 73.18 },
    time: '12 minutes ago',
    status: 'Verified',
    priority: 'High',
    verificationCount: 18,
    supporters: 42,
    aiSummary: 'A large pothole affecting heavy traffic near Alkapuri Circle has been verified by 18 nearby residents.',
    aiAnalysis: {
      severity: 'Medium',
      confidence: 96,
      cause: 'Road surface deterioration caused by prolonged rainfall and heavy vehicle movement.',
      impact: 'Moderate traffic congestion expected during peak hours.',
      risk: 'High for two-wheelers during nighttime.',
      radius: '220 metres',
      recommendation: 'Surface reconstruction within 48 hours.'
    },
    estimatedResolution: '48 Hours',
    category: 'infrastructure',
    assignedDepartment: 'Engineering & Infrastructure',
    assignedOfficer: 'Eng. Rajesh Kumar',
    lastUpdate: '5 minutes ago',
    timestamp: Date.now() - 1000 * 60 * 12,
    workflow: [
      { label: 'Issue Reported', status: 'completed', time: '12m ago' },
      { label: 'AI Verified', status: 'completed', time: '10m ago' },
      { label: 'Community Confirmed', status: 'current', time: '5m ago' },
      { label: 'Department Assigned', status: 'pending' },
      { label: 'Resolved', status: 'pending' }
    ],
    updates: [
      { id: 'u1', user: 'Sunita Rao', content: 'I passed this road today and the pothole is still present.', time: '8m ago' },
      { id: 'u2', user: 'AI Assistant', content: 'Verification score increased based on 3 new user reports.', time: '5m ago', isAuthority: true }
    ],
    isPublic: true,
    tag: 'commissioner'
  }
];

const mapFirestoreToReport = (doc: any): Report => {
  const data = doc.data();
  const id = doc.id;
  
  // Default values for missing fields to match the UI's expectations
  return {
    id,
    citizen: 'Verified Citizen',
    image: data.evidence?.[0] || 'https://images.unsplash.com/photo-1548013146-72479768bbaa?auto=format&fit=crop&q=80&w=2670',
    title: data.description ? (data.description.length > 40 ? data.description.substring(0, 40) + '...' : data.description) : 'Untitled Issue',
    location: typeof data.location === 'string' ? data.location : (data.location?.address || 'Vadodara'),
    coordinates: (data.location?.lat && data.location?.lng)
      ? { lat: data.location.lat, lng: data.location.lng }
      : (data.location?.coordinates || { lat: 22.3072, lng: 73.1812 }),
    time: data.createdAt ? new Date(data.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' today' : 'Recently',
    status: (data.status as ReportStatus) || 'Under Review',
    priority: 'Medium',
    verificationCount: data.verificationCount || 0,
    supporters: data.supporters || 0,
    description: data.description || '',
    evidence: data.evidence || [],
    aiSummary: data.description || 'System is analyzing the reported issue for urban impact.',
    aiAnalysis: {
      severity: 'Medium',
      confidence: 85,
      cause: 'Infrastructure wear or environmental factors.',
      impact: 'Local community accessibility.',
      risk: 'Standard safety concerns.',
      radius: '100m',
      recommendation: 'Immediate inspection by relevant department.'
    },
    estimatedResolution: '72 Hours',
    category: (data.category?.toLowerCase() as ReportCategory) || 'utility',
    assignedDepartment: 'Municipal Corporation',
    assignedOfficer: 'Pending Assignment',
    workflow: [
      { label: 'Issue Reported', status: 'completed' },
      { label: 'AI Verified', status: 'current' },
      { label: 'Department Assigned', status: 'pending' }
    ],
    updates: [
      { id: 'initial', user: 'System', content: 'Report received and queued for verification.', time: 'Just now', isAuthority: true }
    ],
    lastUpdate: 'Just now',
    timestamp: data.createdAt ? new Date(data.createdAt).getTime() : Date.now(),
    isPublic: data.isPublic !== undefined ? data.isPublic : true, // Default to true if not specified for older records
    tag: data.tag || '',
    audioEvidence: data.audioEvidence || null
  };
};

export const CommunityFeed: React.FC<{ filter: string, sortBy: 'newest' | 'supported', onSelectReport: (report: Report) => void }> = ({ filter, sortBy, onSelectReport }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Show both public and potentially all for now to keep feed populated, 
    // but preference for public reports from copilot
    const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const firestoreReports = snapshot.docs
        .map(mapFirestoreToReport)
        .filter(r => r.isPublic !== false); // Only show reports that are public
      
      setReports([...firestoreReports, ...MOCK_REPORTS]);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching issues:", error);
      setReports(MOCK_REPORTS);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredReports = reports.filter(r => {
    if (filter === 'all') return true;
    if (['PENDING', 'Verified', 'Resolved'].includes(filter)) {
      return r.status === filter;
    }
    return r.category === filter;
  });

  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === 'newest') {
      return b.timestamp - a.timestamp;
    } else {
      return b.supporters - a.supporters;
    }
  });

  if (loading) {
    return (
      <div className="py-32 text-center">
        <div className="w-12 h-12 border-4 border-stone-200 border-t-stone-900 rounded-full animate-spin mx-auto mb-6" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Syncing with City Grid...</p>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {sortedReports.map((report) => (
        <ReportCard 
          key={report.id} 
          report={report} 
          onClick={() => onSelectReport(report)}
        />
      ))}
      
      {filteredReports.length === 0 && (
        <div className="py-32 text-center space-y-4">
          <p className="text-3xl font-bold text-stone-300">No stories found in this ward.</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
};
