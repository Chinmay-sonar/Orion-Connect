import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Sparkles, 
  User, 
  Bot, 
  X, 
  MapPin, 
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Leaf
} from 'lucide-react';
import { Card, Button, Badge } from './ui';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  status?: 'SENDING' | 'SENT' | 'ERROR';
}

interface AssistantProps {
  onClose: () => void;
  onReportSuccess: (data: any) => void;
}

export default function Assistant({ onClose, onReportSuccess }: AssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I am your Civic Intelligence steward. How can I help you restore or improve your neighborhood today? You can simply describe an issue, or even share a photo.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
      status: 'SENT'
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/assistant-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      const data = await response.json();
      
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.text || "I'm having trouble connecting to the Orion network. Please try again.",
        timestamp: new Date(),
        status: 'SENT'
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat failed:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: "My connection to the Civic Core is unstable. Protocol interrupted.",
        timestamp: new Date(),
        status: 'ERROR'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-6 bg-charcoal/40 backdrop-blur-xl"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-2xl h-[750px] flex flex-col p-0 overflow-hidden relative glass-card border-black/[0.03] shadow-2xl bg-stone-50 noise-bg"
      >
        {/* Header */}
        <div className="p-8 border-b border-black/[0.03] bg-white/20 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 rounded-2xl bg-charcoal flex items-center justify-center shadow-lg">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-charcoal">Civic Assistant</h3>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-sage-500 animate-pulse" />
                <span className="text-[9px] font-bold text-sage-600 uppercase tracking-[0.2em]">Service Online</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-stone-400 hover:text-charcoal hover:bg-black/5 rounded-full transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Chat Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-10 scrollbar-hide">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                msg.role === 'assistant' ? 'bg-white border border-stone-200 text-sage-600' : 'bg-charcoal text-white'
              }`}>
                {msg.role === 'assistant' ? <Leaf className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </div>
              <div className={`max-w-[80%] space-y-2 ${msg.role === 'user' ? 'text-right' : ''}`}>
                <div className={`p-6 rounded-[2rem] text-base leading-relaxed shadow-sm ${
                  msg.role === 'assistant' 
                    ? 'bg-white text-charcoal-light border border-black/[0.02] rounded-tl-none font-light' 
                    : 'bg-sage-500 text-white rounded-tr-none'
                }`}>
                  {msg.content}
                </div>
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest px-2">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <div className="flex gap-5">
              <div className="w-12 h-12 rounded-2xl bg-white border border-stone-200 text-sage-600 flex items-center justify-center shadow-sm">
                <Leaf className="w-6 h-6" />
              </div>
              <div className="bg-white p-6 rounded-[2rem] rounded-tl-none border border-black/[0.02] shadow-sm">
                <div className="flex gap-1.5">
                  <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-sage-500 rounded-full" />
                  <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-sage-500 rounded-full" />
                  <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-sage-500 rounded-full" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="px-8 py-4 flex gap-4 overflow-x-auto scrollbar-hide border-t border-black/[0.03] bg-white/10">
          {['Report Pothole', 'Water Leak', 'Broken Light', 'Waste Concern'].map((action) => (
            <Badge key={action} variant="sage" className="cursor-pointer hover:bg-sage-500/20 whitespace-nowrap transition-colors h-8">
              {action}
            </Badge>
          ))}
        </div>

        {/* Input Area */}
        <div className="p-8 border-t border-black/[0.03] bg-white/20">
          <div className="relative flex items-center gap-5">
            <div className="flex gap-3">
              <button className="w-12 h-12 rounded-2xl bg-stone-100 border border-stone-200 text-stone-400 hover:text-charcoal transition-all flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </button>
              <button className="w-12 h-12 rounded-2xl bg-stone-100 border border-stone-200 text-stone-400 hover:text-charcoal transition-all flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </button>
            </div>
            <div className="relative flex-1">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Describe your community observation..."
                className="w-full bg-stone-100 border border-stone-200 rounded-2xl px-6 py-4 text-base focus:outline-none focus:ring-2 focus:ring-sage-500/20 transition-all font-light"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim()}
                className="absolute right-2 top-2 bottom-2 w-12 bg-charcoal text-white rounded-xl hover:bg-charcoal/90 disabled:opacity-30 transition-all flex items-center justify-center shadow-lg"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
