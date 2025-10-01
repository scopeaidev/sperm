'use client';

import CandyNavigation from '@/components/CandyNavigation';
import CandyHUD from '@/components/CandyHUD';
import { useState } from 'react';

export default function DesignDemo() {
  const [activeTab, setActiveTab] = useState<'hanger' | 'pass' | 'store'>('hanger');

  return (
    <div className="min-h-screen bg-candy-gradient">
      {/* HUD */}
      <CandyHUD badges={12} coins={5432} tokens={89} />
      
      {/* Header */}
      <header className="sticky top-0 z-50 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-4xl font-black text-candy-bold text-candy-black text-candy-glow">
            🍭 CANDY DESIGN SYSTEM
          </h1>
          <div className="candy-pill">
            <span className="candy-icon-small">✨</span>
            <span className="text-sm">Design Demo</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 pb-24">
        {/* Color Palette */}
        <div className="mb-8 candy-card p-8 shadow-candy-medium">
          <h2 className="text-3xl candy-title mb-6">COLOR PALETTE</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-candy-hot-pink rounded-candy p-4 text-center">
              <div className="text-candy-black font-black">HOT PINK</div>
              <div className="text-sm font-mono">#EB57A4</div>
            </div>
            <div className="bg-candy-yellow rounded-candy p-4 text-center">
              <div className="text-candy-black font-black">YELLOW</div>
              <div className="text-sm font-mono">#FFD447</div>
            </div>
            <div className="bg-candy-cyan rounded-candy p-4 text-center">
              <div className="text-candy-black font-black">CYAN</div>
              <div className="text-sm font-mono">#42C6F0</div>
            </div>
            <div className="bg-candy-black rounded-candy p-4 text-center">
              <div className="text-white font-black">BLACK</div>
              <div className="text-sm font-mono text-white">#1B1B1F</div>
            </div>
          </div>
        </div>

        {/* Card Variants */}
        <div className="mb-8">
          <h2 className="text-3xl candy-title mb-6">CARD VARIANTS</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="candy-card p-6">
              <h3 className="text-xl candy-title mb-3">STANDARD CARD</h3>
              <p className="text-candy-black">This is a standard cyan card with subtle shadows.</p>
            </div>
            
            <div className="candy-card-active p-6">
              <h3 className="text-xl candy-title mb-3">ACTIVE CARD</h3>
              <p className="text-candy-black">Hot pink background with yellow border for active states.</p>
            </div>
            
            <div className="candy-card-premium p-6">
              <h3 className="text-xl candy-title mb-3">PREMIUM CARD</h3>
              <p className="text-candy-black">Gradient background with strong shadows for premium content.</p>
            </div>
            
            <div className="candy-card-glow p-6">
              <h3 className="text-xl candy-title mb-3">GLOW CARD</h3>
              <p className="text-candy-black">Card with glowing shadow effect for special attention.</p>
            </div>
            
            <div className="candy-card-cyan p-6">
              <h3 className="text-xl candy-title mb-3">CYAN CARD</h3>
              <p className="text-candy-black">Pure cyan background with cyan border.</p>
            </div>
            
            <div className="candy-card-yellow p-6">
              <h3 className="text-xl candy-title mb-3">YELLOW CARD</h3>
              <p className="text-candy-black">Bright yellow background for high visibility.</p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mb-8 candy-card p-8 shadow-candy-medium">
          <h2 className="text-3xl candy-title mb-6">BUTTONS</h2>
          <div className="flex flex-wrap gap-4">
            <button className="candy-button">PRIMARY BUTTON</button>
            <button className="candy-button-secondary">SECONDARY BUTTON</button>
            <button className="candy-pill">PILL BUTTON</button>
            <button className="candy-pill-currency">CURRENCY PILL</button>
          </div>
        </div>

        {/* Typography */}
        <div className="mb-8 candy-card p-8 shadow-candy-medium">
          <h2 className="text-3xl candy-title mb-6">TYPOGRAPHY</h2>
          <div className="space-y-4">
            <h1 className="text-4xl candy-title">HEADING 1 - CANDY TITLE</h1>
            <h2 className="text-3xl candy-title">HEADING 2 - CANDY TITLE</h2>
            <h3 className="text-2xl candy-title">HEADING 3 - CANDY TITLE</h3>
            <p className="text-lg text-candy-black">Regular paragraph text in candy black color.</p>
            <p className="text-lg text-candy-bold">Bold uppercase text with wide letter spacing.</p>
            <p className="text-lg text-candy-glow">Text with glowing effect for special emphasis.</p>
          </div>
        </div>

        {/* Icons and Effects */}
        <div className="mb-8 candy-card p-8 shadow-candy-medium">
          <h2 className="text-3xl candy-title mb-6">ICONS & EFFECTS</h2>
          <div className="flex flex-wrap gap-6 items-center">
            <span className="candy-icon-large candy-icon-glow">🏆</span>
            <span className="candy-icon-large candy-icon-bounce">🪙</span>
            <span className="candy-icon-large">💎</span>
            <span className="candy-icon-large">👕</span>
            <span className="candy-icon-large">🎫</span>
            <span className="candy-icon-large">🛍️</span>
            <span className="candy-icon-large">⚡</span>
            <span className="candy-icon-large">✨</span>
          </div>
        </div>

        {/* Special Effects */}
        <div className="mb-8 candy-rainbow p-8 rounded-candy-large">
          <h2 className="text-3xl candy-title mb-6 text-candy-black">RAINBOW EFFECT</h2>
          <p className="text-lg text-candy-black font-bold">
            This card has an animated rainbow gradient background!
          </p>
        </div>
      </main>

      {/* Navigation */}
      <CandyNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
