import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Mic, StopCircle, Play, Pause, RotateCcw, Trash2, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';

interface MediaEvidenceProps {
  onEvidenceChange: (evidence: string[]) => void;
  onAudioChange: (audioUrl: string | null) => void;
  onDescriptionChange: (description: string) => void;
  evidence: string[];
  audioUrl: string | null;
  description: string;
  onCameraOpen: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  tag: string;
  onTagChange: (tag: string) => void;
}

export const MediaEvidence: React.FC<MediaEvidenceProps> = ({
  onEvidenceChange,
  onAudioChange,
  onDescriptionChange,
  evidence,
  audioUrl,
  description,
  onCameraOpen,
  onUpload,
  tag,
  onTagChange
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<'idle' | 'recording' | 'review'>(audioUrl ? 'review' : 'idle');
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      setRecordingError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          onAudioChange(base64Audio);
        };
        reader.readAsDataURL(audioBlob);
      };

      recorder.start();
      setIsRecording(true);
      setRecordingStatus('recording');
    } catch (err: any) {
      console.error('Error accessing microphone:', err);
      setRecordingError('Microphone permission denied or not available.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    setRecordingStatus('review');
  };

  const resetRecording = () => {
    setRecordingStatus('idle');
    onAudioChange(null);
    setIsPlaying(false);
  };

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Side: Mandatory Description */}
        <div className="space-y-8 p-10 rounded-[3rem] bg-stone-950 border border-white/5 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-white/10 transition-colors" />
          
          <div className="flex items-center justify-between relative z-10">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.4em]">1. Written Account</label>
            {description.length >= 10 && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2 text-emerald-500">
                <CheckCircle2 size={14} />
                <span className="text-[9px] font-bold uppercase tracking-widest">Validated</span>
              </motion.div>
            )}
          </div>

          <textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Provide a detailed description of the incident..."
            className="w-full h-44 bg-transparent border-none focus:ring-0 text-2xl font-bold text-white placeholder:text-stone-800 resize-none relative z-10"
          />
          
          <div className="relative z-10 pt-4 border-t border-white/5 flex flex-col gap-2.5">
            <label className="text-[9px] font-bold text-stone-500 uppercase tracking-widest flex items-center gap-1.5">
              <span>🏷️</span> Tag Relevant Authority
            </label>
            <select
              value={tag}
              onChange={(e) => onTagChange(e.target.value)}
              className="w-full p-4 rounded-2xl bg-stone-900 border border-white/10 text-xs font-semibold text-white focus:outline-none focus:border-white/30 transition-colors cursor-pointer"
            >
              <option value="">No authority tagged</option>
              <option value="Mayor">Mayor 👑</option>
              <option value="Commissioner">Commissioner 🏛️</option>
              <option value="Municipal">Municipal Corporation 🏢</option>
              <option value="Water Department">Water Department 💧</option>
              <option value="Fire Department">Fire Department 🚒</option>
              <option value="Police Department">Police Department 🚨</option>
            </select>
          </div>
          
          <div className="relative z-10 pt-2 flex justify-between items-center text-[9px] font-bold uppercase tracking-widest">
            <span className={description.length < 10 ? 'text-red-500' : 'text-stone-600'}>
              {description.length < 10 ? `Need ${10 - description.length} more characters` : 'Description Verified'}
            </span>
          </div>
        </div>

        {/* Right Side: Media Evidence */}
        <div className="space-y-8 p-10 rounded-[3rem] bg-stone-950 border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.4em]">2. Visual & Audio Evidence</label>
            <span className="text-[9px] font-bold text-stone-600 uppercase tracking-widest">Optional but recommended</span>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {/* Camera */}
            <motion.button
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCameraOpen}
              className="aspect-square rounded-[2.5rem] bg-white text-stone-900 flex flex-col items-center justify-center gap-4 transition-all shadow-xl hover:bg-stone-100"
            >
              <Camera size={28} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Capture</span>
            </motion.button>

            {/* Upload */}
            <motion.button
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => document.getElementById('media-upload')?.click()}
              className="aspect-square rounded-[2.5rem] bg-stone-900 text-white flex flex-col items-center justify-center gap-4 border border-white/10 hover:border-white/40 hover:bg-stone-800 transition-all"
            >
              <Upload size={28} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Upload</span>
            </motion.button>
            <input id="media-upload" type="file" className="hidden" accept="image/*,video/*" onChange={onUpload} />

            {/* Voice Recording */}
            <AnimatePresence mode="wait">
              {recordingStatus === 'idle' ? (
                <motion.button
                  key="record-btn"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startRecording}
                  className="aspect-square rounded-[2.5rem] bg-stone-900 text-white flex flex-col items-center justify-center gap-4 border border-white/10 hover:border-emerald-500 transition-all"
                >
                  <Mic size={28} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Voice</span>
                </motion.button>
              ) : recordingStatus === 'recording' ? (
                <motion.button
                  key="stop-btn"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={stopRecording}
                  className="aspect-square rounded-[2.5rem] bg-red-600 text-white flex flex-col items-center justify-center gap-4 transition-all animate-pulse"
                >
                  <StopCircle size={28} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Stop</span>
                </motion.button>
              ) : (
                <motion.div
                  key="review-audio"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="aspect-square rounded-[2.5rem] bg-emerald-600/10 border border-emerald-500/30 flex flex-col items-center justify-center gap-4 relative"
                >
                  <div className="flex items-center gap-3">
                    <button onClick={togglePlayback} className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                      {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-1" />}
                    </button>
                    <button onClick={resetRecording} className="w-10 h-10 rounded-full bg-stone-900 border border-white/10 flex items-center justify-center text-stone-400">
                      <RotateCcw size={16} />
                    </button>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-emerald-500">Audio Ready</span>
                  {audioUrl && <audio ref={audioRef} src={audioUrl} className="hidden" onEnded={() => setIsPlaying(false)} />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {recordingError && (
            <div className="flex items-center gap-2 text-red-500 px-4 py-3 rounded-2xl bg-red-500/5 border border-red-500/10">
              <AlertCircle size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">{recordingError}</span>
            </div>
          )}

          {/* Evidence Grid */}
          {evidence.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold text-stone-600 uppercase tracking-widest">{evidence.length} Attachments</span>
                <button onClick={() => onEvidenceChange([])} className="text-[9px] font-bold text-red-500 uppercase tracking-widest hover:underline">Clear All</button>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {evidence.map((src, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative group aspect-square"
                  >
                    <img src={src} className="w-full h-full rounded-2xl object-cover border border-white/10" />
                    <button
                      onClick={() => onEvidenceChange(evidence.filter((_, idx) => idx !== i))}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
