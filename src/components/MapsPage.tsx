import React from 'react';
import { CommunityNavigation } from './community/Navigation';
import { CommunityMap } from './community/Map';

interface MapsPageProps {
  onNavigate: (page: any) => void;
}

export const MapsPage: React.FC<MapsPageProps> = ({ onNavigate }) => {
  return (
    <div className="h-screen flex flex-col bg-[#faf9f6]">
      <main className="flex-1 relative pt-20 z-0">
        <div className="w-full h-full px-6 pb-6 z-0">
          <div className="w-full h-full rounded-[3.5rem] overflow-hidden shadow-2xl border border-stone-100 z-0">
             {/* Using the component logic directly for a seamless full-page experience */}
             <div className="w-full h-full relative z-0">
                <CommunityMap onClose={() => onNavigate('community')} isFullPage={false} />
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};
