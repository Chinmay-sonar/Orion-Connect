import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Navigation, Info, ArrowRight, ShieldCheck, Users, Activity, Layers, MapPin, Clock } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Report, ReportStatus, ReportCategory } from './types';
import { MOCK_REPORTS } from './Feed';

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

interface CommunityMapProps {
  onClose: () => void;
  isFullPage?: boolean;
  filterUserId?: string;
  title?: string;
  subtitle?: string;
}

const VADODARA_CENTER: [number, number] = [22.3072, 73.1812];

const LANDMARKS = [
  { name: 'Sayaji Baug', coords: { lat: 22.3129, lng: 73.1843 } },
  { name: 'Laxmi Vilas Palace', coords: { lat: 22.2939, lng: 73.1916 } },
  { name: 'MS University', coords: { lat: 22.3117, lng: 73.1834 } },
  { name: 'Gotri Lake', coords: { lat: 22.3168, lng: 73.1414 } },
  { name: 'Alkapuri', coords: { lat: 22.3113, lng: 73.1706 } },
  { name: 'Fatehgunj', coords: { lat: 22.3213, lng: 73.1883 } },
];

const mapFirestoreToReport = (doc: any): Report => {
  const data = doc.data();
  const id = doc.id;
  
  const coordinates = data.location?.lat && data.location?.lng 
    ? { lat: data.location.lat, lng: data.location.lng }
    : (data.location?.coordinates || { lat: VADODARA_CENTER[0], lng: VADODARA_CENTER[1] });

  return {
    id,
    citizen: 'Verified Citizen',
    image: data.media?.[0] || 'https://images.unsplash.com/photo-1548013146-72479768bbaa?auto=format&fit=crop&q=80&w=2670',
    title: data.title || (data.description ? (data.description.length > 40 ? data.description.substring(0, 40) + '...' : data.description) : 'Untitled Issue'),
    location: typeof data.location === 'string' ? data.location : (data.location?.address || 'Vadodara'),
    coordinates,
    time: data.createdAt ? new Date(data.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' today' : 'Recently',
    status: (data.status as ReportStatus) || 'PENDING',
    priority: 'Medium',
    verificationCount: data.verificationCount || 0,
    supporters: data.supporters || 0,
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
    isPublic: data.isPublic !== undefined ? data.isPublic : true,
    tag: data.tag || ''
  };
};

const getCategoryIcon = (category: string, isPersonal: boolean) => {
  const color = isPersonal ? 'rgba(255, 255, 255, 0.9)' : 'rgba(15, 15, 15, 0.8)';
  const border = isPersonal ? '2px solid rgba(0,0,0,0.8)' : '1.5px solid rgba(255,255,255,0.2)';
  const glowClass = isPersonal ? 'animate-pulse shadow-[0_0_25px_rgba(255,255,255,0.6)]' : 'shadow-[0_4px_12px_rgba(0,0,0,0.3)]';
  
  return L.divIcon({
    className: 'custom-glass-pin',
    html: `<div class="${glowClass}" style="
             background: ${color}; 
             backdrop-filter: blur(8px);
             width: 16px; 
             height: 16px; 
             border-radius: 50%; 
             border: ${border};
           "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8]
  });
};

export const CommunityMap: React.FC<CommunityMapProps> = ({ 
  onClose, 
  isFullPage = true,
  filterUserId,
  title = "City Grid",
  subtitle = "Live Infrastructure Visualization"
}) => {
  const [selectedMarker, setSelectedMarker] = useState<Report | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [flyToCoords, setFlyToCoords] = useState<{ lat: number, lng: number } | null>(null);

  const filteredLandmarks = LANDMARKS.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let firestoreReports = snapshot.docs
        .map(mapFirestoreToReport)
        .filter(r => r.isPublic !== false);
      
      if (filterUserId) {
        firestoreReports = snapshot.docs
          .filter(doc => doc.data().authorId === filterUserId)
          .map(mapFirestoreToReport);
        setReports(firestoreReports);
      } else {
        setReports([...firestoreReports, ...MOCK_REPORTS]);
      }
      
      setLoading(false);
    }, (error) => {
      console.error("Error fetching markers:", error);
      if (!filterUserId) setReports(MOCK_REPORTS);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [filterUserId]);

  const statusColors = {
    'Verified': 'text-blue-500',
    'Under Review': 'text-amber-500',
    'Assigned': 'text-indigo-500',
    'Repair In Progress': 'text-orange-500',
    'Quality Inspection': 'text-purple-500',
    'Resolved': 'text-emerald-500',
    'High Priority': 'text-rose-500'
  };

  const content = (
    <motion.div
      initial={isFullPage ? { y: 100, scale: 0.95, opacity: 0 } : { opacity: 0 }}
      animate={isFullPage ? { y: 0, scale: 1, opacity: 1 } : { opacity: 1 }}
      exit={isFullPage ? { y: 100, scale: 0.95, opacity: 0 } : { opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full h-full relative ${isFullPage ? 'max-w-7xl bg-white rounded-[4rem] shadow-[0_80px_160px_-40px_rgba(0,0,0,0.4)]' : 'bg-white'} overflow-hidden flex flex-col`}
    >
      {/* Map Header - Compact when inline */}
      <div className={`${isFullPage ? 'px-12 py-8' : 'px-8 py-4'} border-b border-stone-100 flex items-center justify-between bg-white relative z-[20]`}>
        <div className="flex items-center gap-6 md:gap-12">
          <div className="space-y-1">
            <h2 className={`${isFullPage ? 'text-2xl' : 'text-lg'} font-bold text-stone-900 tracking-tight`}>{title}</h2>
            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-stone-400">{subtitle}</p>
          </div>
          
          <div className={`${isFullPage ? 'flex' : 'hidden md:flex'} items-center gap-4 bg-stone-50 rounded-full px-6 py-2 border border-stone-100 min-w-[200px] md:min-w-[400px] relative`}>
            <Search size={14} className="text-stone-300" />
            <input 
              placeholder="Search location..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-xs font-semibold text-stone-900 placeholder:text-stone-300 w-full"
            />
            {searchQuery && filteredLandmarks.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-3xl border border-stone-100 shadow-2xl p-4 space-y-1 z-[2000]">
                {filteredLandmarks.map(landmark => (
                  <button
                    key={landmark.name}
                    onClick={() => {
                      setFlyToCoords(landmark.coords);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-6 py-3 rounded-2xl hover:bg-stone-50 text-[10px] font-bold text-stone-600 hover:text-stone-900 transition-all"
                  >
                    {landmark.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                  setFlyToCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                });
              }
            }}
            className="p-3 rounded-full bg-stone-50 text-stone-400 hover:bg-stone-900 hover:text-white transition-all duration-500"
          >
            <Navigation size={18} />
          </button>
          {isFullPage && (
            <button 
              onClick={onClose}
              className="p-3 rounded-full bg-stone-900 text-white hover:bg-stone-800 transition-all duration-500"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative bg-stone-50 z-[10]">
        <MapContainer 
          center={VADODARA_CENTER} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          {/* Esri World Imagery (Satellite) */}
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
          />
          {/* Labels layer */}
          <TileLayer
            url="https://stamen-tiles-{s}.a.ssl.fastly.net/toner-labels/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="http://stamen.com">Stamen Design</a>'
          />

          {reports.map((report) => (
            <Marker 
              key={report.id} 
              position={[report.coordinates.lat, report.coordinates.lng]}
              icon={getCategoryIcon(report.category, !!filterUserId)}
              eventHandlers={{
                click: () => setSelectedMarker(report),
                mouseover: (e) => {
                  e.target.openPopup();
                }
              }}
            >
              <Popup className="glass-tooltip">
                <div className="p-4 glass-chill rounded-[2rem] border border-white/10 min-w-[200px] shadow-2xl backdrop-blur-2xl">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-stone-500">{report.category}</span>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-stone-600" />
                        <span className="text-[8px] font-bold uppercase text-stone-700">{report.status}</span>
                      </div>
                    </div>
                    <h4 className="text-sm font-serif italic text-white tracking-tight leading-tight">{report.title}</h4>
                    <div className="pt-2 mt-2 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[8px] font-bold text-stone-700 uppercase tracking-widest">{report.time}</span>
                      <div className="flex items-center gap-2">
                         <ShieldCheck size={10} className="text-stone-600" />
                         <span className="text-[9px] font-bold text-stone-600">{report.verificationCount}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
          
          <MapController selectedCoords={flyToCoords || selectedMarker?.coordinates} />
        </MapContainer>

        {/* Map Overlay Controls */}
        <div className="absolute bottom-12 left-12 flex items-center gap-4 z-[1000]">
          <div className="bg-white/90 backdrop-blur-xl p-3 rounded-[2rem] border border-stone-100 flex items-center gap-6 shadow-2xl">
            {[
              { label: 'Utility', color: 'bg-blue-500' },
              { label: 'Safety', color: 'bg-rose-500' },
              { label: 'Roads', color: 'bg-amber-500' },
              { label: 'Resolved', color: 'bg-emerald-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 px-4">
                <div className={`w-2 h-2 rounded-full ${item.color}`} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-stone-600">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (!isFullPage) return content;

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 md:p-12 bg-stone-900/60 backdrop-blur-md">
      {content}
    </div>
  );
};

const MapController = ({ selectedCoords }: { selectedCoords?: { lat: number, lng: number } }) => {
  const map = useMap();
  useEffect(() => {
    if (selectedCoords) {
      map.flyTo([selectedCoords.lat, selectedCoords.lng], 16, {
        duration: 1.5
      });
    }
  }, [selectedCoords, map]);
  return null;
};
