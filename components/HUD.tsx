'use client';

import { designSystem } from '@/lib/design-system';

interface HUDItem {
  type: 'badge' | 'coin' | 'custom';
  label: string;
  value: string | number;
  icon?: string;
  color?: string;
}

interface HUDProps {
  items: HUDItem[];
  className?: string;
}

const defaultIconMap: Record<string, string> = {
  badge: '🏆',
  coin: '💰',
};

export default function HUD({ items, className = '' }: HUDProps) {
  return (
    <div className={className} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      {items.map((item, index) => (
        <div
          key={index}
          className="ds-hud-counter ds-pill ds-hover-lift"
          style={{ 
            backgroundColor: item.color || 'rgba(0, 0, 0, 0.3)',
            color: 'white'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '14px' }}>
              {item.icon || defaultIconMap[item.type] || '📊'}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="ds-label" style={{ fontSize: '12px', opacity: 0.8 }}>
                {item.label}
              </span>
              <span style={{ fontWeight: 'bold', fontSize: '14px' }}>
                {item.value}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
