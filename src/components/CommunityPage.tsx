import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CommunityHero } from './community/Hero';
import { CommunityFeed } from './community/Feed';
import { CommunityMap } from './community/Map';
import { CommunityActivity } from './community/Activity';
import { CommunityFilters } from './community/Filters';
import { CommunityNavigation } from './community/Navigation';
import { Leaderboard } from './community/Leaderboard';
import { ReportDetail } from './community/ReportDetail';
import { Report } from './community/types';

import { ImpactDashboard } from './community/ImpactDashboard';
import { UserProfile } from './community/UserProfile';

interface CommunityPageProps {
  onNavigate: (page: string) => void;
}

export const CommunityPage: React.FC<CommunityPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'impact' | 'profile'>('feed');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'supported'>('newest');
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 selection:bg-stone-200">
      <main className="relative">
        <AnimatePresence mode="wait">
          {activeTab === 'feed' && (
            <motion.div
              key="hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <CommunityHero 
                onOpenMap={() => setIsMapOpen(true)}
                onExploreReports={() => {
                  const feedElement = document.getElementById('feed-section');
                  feedElement?.scrollIntoView({ behavior: 'smooth' });
                }}
                onReportIssue={() => onNavigate('copilot')}
                onViewLeaderboard={() => setActiveTab('profile')}
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className={`max-w-7xl mx-auto px-6 md:px-12 ${activeTab === 'feed' ? 'py-32' : 'pt-40 pb-32'}`}>
          {/* Sub Navigation */}
          <div className="flex items-center gap-12 mb-20 border-b border-stone-100">
            {[
              { id: 'feed', label: 'Civic Feed' },
              { id: 'impact', label: 'Impact Dashboard' },
              { id: 'profile', label: 'My Contributions' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-8 text-[11px] font-bold uppercase tracking-[0.4em] transition-all relative ${activeTab === tab.id ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'}`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-stone-900 rounded-full" 
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'feed' && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div id="feed-section" className="space-y-32">
                  {/* Activity Section */}
                  <section>
                    <div className="mb-12">
                      <h2 className="text-sm font-light uppercase tracking-[0.3em] text-stone-400 mb-4">Pulse</h2>
                      <p className="text-3xl font-semibold text-stone-900">Live Community Activity</p>
                    </div>
                    <CommunityActivity />
                  </section>

                  {/* Feed Section */}
                  <section className="space-y-16">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                      <div className="space-y-6">
                        <div>
                          <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-stone-400 mb-4">The Feed</h2>
                          <p className="text-4xl md:text-5xl font-bold text-stone-900 leading-tight">
                            Civic Stories from <br /> across Vadodara
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-4 pt-4">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Sort by:</span>
                          <div className="flex gap-2 p-1 bg-stone-100 rounded-full">
                            {[
                              { id: 'newest', label: 'Newest' },
                              { id: 'supported', label: 'Most Supported' }
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                onClick={() => setSortBy(opt.id as 'newest' | 'supported')}
                                className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all duration-300 ${sortBy === opt.id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <CommunityFilters activeFilter={filter} onFilterChange={setFilter} />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                      <div className="lg:col-span-8">
                        <CommunityFeed filter={filter} sortBy={sortBy} onSelectReport={setSelectedReport} />
                      </div>
                      <div className="lg:col-span-4 space-y-16">
                        <div className="sticky top-32 space-y-16">
                          <section>
                            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-8">Top Contributors</h3>
                            <Leaderboard />
                          </section>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </motion.div>
            )}

            {activeTab === 'impact' && (
              <motion.div
                key="impact"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <ImpactDashboard />
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <UserProfile />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {isMapOpen && (
          <CommunityMap onClose={() => setIsMapOpen(false)} />
        )}
        {selectedReport && (
          <ReportDetail 
            report={selectedReport} 
            onClose={() => setSelectedReport(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};
