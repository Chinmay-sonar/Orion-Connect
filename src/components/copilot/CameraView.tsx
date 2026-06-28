import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, X, Check, Loader2 } from 'lucide-react';

interface CameraViewProps {
  onCapture: (image: string) => void;
  onClose: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error('Camera access denied:', err);
        setError('Camera access is required for this feature.');
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureImage = () => {
    if (!videoRef.current) return;
    setIsCapturing(true);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      
      // Simulate analysis delay
      setTimeout(() => {
        onCapture(dataUrl);
      }, 1000);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col"
    >
      {/* Viewport */}
      <div className="relative flex-1 overflow-hidden">
        {error ? (
          <div className="h-full flex items-center justify-center p-12 text-center text-white space-y-6">
            <p className="text-xl font-bold">{error}</p>
            <button 
              onClick={onClose}
              className="px-8 py-4 rounded-full border border-white/20 text-xs font-bold uppercase tracking-[0.3em]"
            >
              Close Camera
            </button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            
            {/* Scrutiny Overlay */}
            <div className="absolute inset-0 border-[40px] md:border-[100px] border-black/20" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] border border-white/30 rounded-full" />
          </>
        )}
      </div>

      {/* Controls */}
      <div className="h-48 bg-black flex items-center justify-between px-12 md:px-32">
        <button 
          onClick={onClose}
          className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <motion.button 
          whileTap={{ scale: 0.95 }}
          onClick={captureImage}
          disabled={!!error || isCapturing}
          className="group relative w-20 h-20 rounded-full border-4 border-white p-1"
        >
          <div className="w-full h-full rounded-full bg-white group-hover:scale-95 transition-transform flex items-center justify-center">
            {isCapturing && <Loader2 className="w-8 h-8 text-black animate-spin" />}
          </div>
        </motion.button>

        <div className="w-14 h-14" /> {/* Spacer */}
      </div>

      <div className="absolute bottom-56 left-0 w-full text-center">
        <span className="text-[10px] font-bold text-white uppercase tracking-[0.5em] opacity-40">
          Focus on Issue
        </span>
      </div>
    </motion.div>
  );
};
