'use client';

import { designSystem } from '@/lib/design-system';

interface TopBarProps {
  title: string;
  subtitle?: string;
  icons?: string[];
  className?: string;
}

const iconMap: Record<string, string> = {
  home: '🏠',
  hanger: '👕',
  character: '👤',
  pass: '🎫',
  store: '🛒',
  settings: '⚙️',
};

export default function TopBar({ 
  title, 
  subtitle, 
  icons = designSystem.components.topBar.icons,
  className = '' 
}: TopBarProps) {
  return (
    <header className={`ds-topbar ds-pill ${className}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <h1 className="ds-heading" style={{ color: 'white', marginBottom: '4px' }}>
            {title}
          </h1>
          {subtitle && (
            <p className="ds-label" style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>
              {subtitle}
            </p>
          )}
        </div>
        
        {icons && icons.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {icons.map((icon, index) => (
              <button
                key={index}
                className="ds-hover-lift ds-active-scale ds-focus-ring"
                style={{
                  padding: '12px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                aria-label={icon}
              >
                <span style={{ fontSize: '18px' }}>
                  {iconMap[icon] || icon}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
