import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, MapPin, Loader2, Search, ArrowRight } from 'lucide-react';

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

interface LocationPickerProps {
  onSelect: (location: any) => void;
  location?: any;
}

const DEFAULT_CENTER: [number, number] = [22.3072, 73.1812]; // Vadodara

const MapEvents = ({ onMapClick }: { onMapClick: (latlng: L.LatLng) => void }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    },
  });
  return null;
};

const MapController = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

export const LocationPicker: React.FC<LocationPickerProps> = ({ onSelect, location }) => {
  const [method, setMethod] = useState<'auto' | 'manual' | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const handleAutoLocation = () => {
    setIsLocating(true);
    setMethod('auto');
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          // In a real app, reverse geocode here. Simulating:
          setTimeout(() => {
            onSelect({
              lat: latitude,
              lng: longitude,
              address: 'Current Location (Automated Geocode)'
            });
            setIsLocating(false);
          }, 1500);
        },
        (error) => {
          console.error('Error fetching location:', error);
          setIsLocating(false);
          setMethod('manual');
        }
      );
    } else {
      setIsLocating(false);
      setMethod('manual');
    }
  };

  return (
    <div className="space-y-12 w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.button
          whileHover={{ y: -8 }}
          onClick={handleAutoLocation}
          className={`
            p-12 rounded-[4rem] border transition-all duration-700 text-left relative overflow-hidden group
            ${method === 'auto' ? 'bg-white border-white shadow-2xl' : 'bg-stone-950 border-white/5 hover:border-white/20'}
          `}
        >
          <div className={`
            w-16 h-16 rounded-2xl mb-8 flex items-center justify-center transition-all duration-700
            ${method === 'auto' ? 'bg-stone-900 text-white' : 'bg-stone-900 text-stone-500 group-hover:bg-white group-hover:text-stone-900'}
          `}>
            {isLocating ? <Loader2 className="w-8 h-8 animate-spin" /> : <Navigation className="w-8 h-8" />}
          </div>
          <h3 className={`text-2xl font-bold mb-2 ${method === 'auto' ? 'text-stone-900' : 'text-white'}`}>
            Auto Detect
          </h3>
          <p className={`text-[10px] font-bold uppercase tracking-[0.3em] ${method === 'auto' ? 'text-stone-500' : 'text-stone-600'}`}>
            Use current coordinates
          </p>
        </motion.button>

        <motion.button
          whileHover={{ y: -8 }}
          onClick={() => setMethod('manual')}
          className={`
            p-12 rounded-[4rem] border transition-all duration-700 text-left relative overflow-hidden group
            ${method === 'manual' ? 'bg-white border-white shadow-2xl' : 'bg-stone-950 border-white/5 hover:border-white/20'}
          `}
        >
          <div className={`
            w-16 h-16 rounded-2xl mb-8 flex items-center justify-center transition-all duration-700
            ${method === 'manual' ? 'bg-stone-900 text-white' : 'bg-stone-900 text-stone-500 group-hover:bg-white group-hover:text-stone-900'}
          `}>
            <MapPin className="w-8 h-8" />
          </div>
          <h3 className={`text-2xl font-bold mb-2 ${method === 'manual' ? 'text-stone-900' : 'text-white'}`}>
            Manual Pin
          </h3>
          <p className={`text-[10px] font-bold uppercase tracking-[0.3em] ${method === 'manual' ? 'text-stone-500' : 'text-stone-600'}`}>
            Select on city grid
          </p>
        </motion.button>
      </div>

      <AnimatePresence>
        {(method === 'manual' || location) && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="space-y-8"
          >
            <div className="h-[500px] w-full rounded-[4rem] overflow-hidden border border-white/5 relative bg-stone-900 shadow-inner">
              <MapContainer 
                center={location ? [location.lat, location.lng] : DEFAULT_CENTER} 
                zoom={14} 
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
              >
                <TileLayer
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
                />
                <TileLayer
                  url="https://stamen-tiles-{s}.a.ssl.fastly.net/toner-labels/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="http://stamen.com">Stamen Design</a>'
                />
                <MapEvents onMapClick={(latlng) => {
                  onSelect({
                    lat: latlng.lat,
                    lng: latlng.lng,
                    address: `Coordinate: ${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`
                  });
                }} />
                {location && <Marker position={[location.lat, location.lng]} />}
                {location && <MapController center={[location.lat, location.lng]} />}
              </MapContainer>
            </div>

            {location && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-8 rounded-[2.5rem] bg-white border border-white shadow-2xl flex items-center justify-between gap-6"
              >
                <div className="flex items-center gap-6 overflow-hidden">
                  <div className="w-12 h-12 rounded-full bg-stone-900 text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <p className="text-xl font-bold text-stone-900 truncate">
                    {location.address}
                  </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-600">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[9px] font-bold uppercase tracking-widest">Locked</span>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
