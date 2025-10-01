'use client';

import { useState } from 'react';

interface CandyNavigationProps {
  activeTab?: 'hanger' | 'pass' | 'store';
  onTabChange?: (tab: 'hanger' | 'pass' | 'store') => void;
}

export default function CandyNavigation({ activeTab = 'hanger', onTabChange }: CandyNavigationProps) {
  const [currentTab, setCurrentTab] = useState<'hanger' | 'pass' | 'store'>(activeTab);

  const handleTabClick = (tab: 'hanger' | 'pass' | 'store') => {
    setCurrentTab(tab);
    onTabChange?.(tab);
  };

  const tabs = [
    {
      id: 'hanger' as const,
      icon: '👕',
      label: 'Hanger',
      description: 'Your Collection'
    },
    {
      id: 'pass' as const,
      icon: '🎫',
      label: 'Pass',
      description: 'Season Pass'
    },
    {
      id: 'store' as const,
      icon: '🛍️',
      label: 'Store',
      description: 'Buy Items'
    }
  ];

  return (
    <nav className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="candy-nav flex items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className={`
              flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-300
              ${currentTab === tab.id 
                ? 'bg-candy-hot-pink text-candy-black shadow-candy-strong' 
                : 'text-white hover:bg-white/10'
              }
            `}
          >
            <span className="candy-icon-large text-2xl">{tab.icon}</span>
            <div className="text-left">
              <div className={`font-bold text-sm ${currentTab === tab.id ? 'text-candy-black' : 'text-white'}`}>
                {tab.label}
              </div>
              <div className={`text-xs ${currentTab === tab.id ? 'text-candy-black/70' : 'text-white/70'}`}>
                {tab.description}
              </div>
            </div>
          </button>
        ))}
      </div>
    </nav>
  );
}
