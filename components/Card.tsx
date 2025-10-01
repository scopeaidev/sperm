'use client';

import { designSystem } from '@/lib/design-system';

interface CardProps {
  title: string;
  icon?: string;
  background?: 'active' | 'inactive' | 'custom';
  customBackground?: string;
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  isClickable?: boolean;
}

const iconMap: Record<string, string> = {
  hanger: '👕',
  mascot: '🎭',
  window: '🪟',
};

export default function Card({
  title,
  icon,
  background = 'inactive',
  customBackground,
  children,
  className = '',
  onClick,
  isClickable = false,
}: CardProps) {
  const getBackgroundClass = () => {
    if (customBackground) return '';
    if (background === 'active') return 'ds-card-active';
    if (background === 'inactive') return 'ds-card-inactive';
    return 'ds-card';
  };

  const cardStyle = customBackground ? { backgroundColor: customBackground } : {};

  const CardElement = isClickable ? 'button' : 'div';

  return (
    <CardElement
      className={`${getBackgroundClass()} ds-rounded ds-elevation-low ds-hover-lift ${
        isClickable ? 'ds-active-scale ds-focus-ring' : ''
      } ${className}`}
      style={{
        ...cardStyle,
        cursor: isClickable ? 'pointer' : 'default',
        border: 'none',
        width: '100%',
        textAlign: 'left'
      }}
      onClick={onClick}
      disabled={isClickable && !onClick}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        {icon && (
          <span style={{ fontSize: '24px' }}>
            {iconMap[icon] || icon}
          </span>
        )}
        <h3 className="ds-heading" style={{ color: 'white', margin: 0 }}>
          {title}
        </h3>
      </div>
      {children}
    </CardElement>
  );
}
