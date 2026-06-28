import React from 'react';
import { 
  Globe, 
  Layers, 
  UserCheck, 
  Shield, 
  Plus,
  Home,
  LogOut,
  Bell
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from './ui';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onReportClick: () => void;
  onHomeClick: () => void;
}

export default function Layout({ children, activeTab, setActiveTab, onReportClick, onHomeClick }: LayoutProps) {
  const navItems = [
    { id: 'map', label: 'Living Twin', icon: Globe },
    { id: 'issues', label: 'Civic Feed', icon: Layers },
    { id: 'citizen', label: 'Stewardship', icon: UserCheck },
  ];

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Top Navigation */}
      <header className="px-8 md:px-16 py-10 max-w-[1600px] mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-12">
          <button 
            onClick={onHomeClick}
            className="flex items-center gap-2 group transition-transform active:scale-95"
          >
            <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-charcoal">
              <path d="M20 5L35 30H5L20 5Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2"/>
              <circle cx="20" cy="18" r="4" fill="currentColor"/>
            </svg>
            <span className="text-2xl font-serif font-bold tracking-tight text-charcoal">Community Hero</span>
          </button>

          <nav className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "text-[13px] font-medium transition-colors",
                  activeTab === item.id 
                    ? "text-charcoal" 
                    : "text-charcoal/40 hover:text-charcoal"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <Button 
            onClick={onReportClick}
            variant="primary"
            size="md"
            className="rounded-lg bg-charcoal text-white hover:bg-charcoal/90 px-8 h-12 text-[13px] font-semibold"
          >
            Report issue
          </Button>
          
          <button 
            onClick={onHomeClick}
            className="p-2 text-charcoal/40 hover:text-charcoal transition-all"
            title="Return to Landing"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 pb-40">
        <div className="max-w-7xl mx-auto px-6">
          {children}
        </div>
      </div>

      {/* Bottom Mobile Nav */}
      <nav className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] bg-white rounded-2xl p-4 flex items-center justify-around shadow-2xl border border-black/[0.03]">
        <button onClick={onHomeClick} className="p-3 text-charcoal/40 hover:text-charcoal transition-all"><Home className="w-6 h-6" /></button>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "p-3 transition-all",
              activeTab === item.id ? "text-charcoal" : "text-charcoal/40"
            )}
          >
            <item.icon className="w-6 h-6" />
          </button>
        ))}
      </nav>
    </div>
  );
}
