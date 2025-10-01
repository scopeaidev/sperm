'use client';

interface CandyHUDProps {
  badges?: number;
  coins?: number;
  tokens?: number;
  className?: string;
}

export default function CandyHUD({ badges = 0, coins = 0, tokens = 0, className = '' }: CandyHUDProps) {
  return (
    <div className={`fixed top-4 right-4 z-40 flex flex-col gap-3 ${className}`}>
      {/* Badge Counter */}
      <div className="candy-pill-currency flex items-center gap-2 px-4 py-2">
        <span className="candy-icon-small">🏆</span>
        <span className="font-black text-candy-bold text-sm">BADGES</span>
        <span className="font-black text-lg">{badges}</span>
      </div>

      {/* Coin Counter */}
      <div className="candy-pill-currency flex items-center gap-2 px-4 py-2">
        <span className="candy-icon-small">🪙</span>
        <span className="font-black text-candy-bold text-sm">COINS</span>
        <span className="font-black text-lg">{coins.toLocaleString()}</span>
      </div>

      {/* Token Counter */}
      <div className="candy-pill-currency flex items-center gap-2 px-4 py-2">
        <span className="candy-icon-small">💎</span>
        <span className="font-black text-candy-bold text-sm">TOKENS</span>
        <span className="font-black text-lg">{tokens.toLocaleString()}</span>
      </div>
    </div>
  );
}

// Alternative compact version for smaller screens
export function CandyHUDCompact({ badges = 0, coins = 0, tokens = 0, className = '' }: CandyHUDProps) {
  return (
    <div className={`fixed top-4 right-4 z-40 flex gap-2 ${className}`}>
      {/* Badge Counter */}
      <div className="candy-pill-currency flex items-center gap-1 px-3 py-1">
        <span className="text-sm">🏆</span>
        <span className="font-black text-xs">{badges}</span>
      </div>

      {/* Coin Counter */}
      <div className="candy-pill-currency flex items-center gap-1 px-3 py-1">
        <span className="text-sm">🪙</span>
        <span className="font-black text-xs">{coins > 1000 ? `${(coins/1000).toFixed(1)}K` : coins}</span>
      </div>

      {/* Token Counter */}
      <div className="candy-pill-currency flex items-center gap-1 px-3 py-1">
        <span className="text-sm">💎</span>
        <span className="font-black text-xs">{tokens > 1000 ? `${(tokens/1000).toFixed(1)}K` : tokens}</span>
      </div>
    </div>
  );
}
