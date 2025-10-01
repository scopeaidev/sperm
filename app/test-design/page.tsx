'use client';

import TopBar from '@/components/TopBar';
import Card from '@/components/Card';
import HUD from '@/components/HUD';

export default function TestDesignPage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Top Bar */}
      <div style={{ position: 'sticky', top: 0, zIndex: 50, padding: '16px' }}>
        <TopBar
          title="🎨 Design System Test"
          subtitle="Showcasing all design system components"
        />
      </div>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px' }}>
        {/* HUD Examples */}
        <Card
          title="HUD Components"
          background="active"
          style={{ marginBottom: '32px' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <HUD 
              items={[
                { type: 'badge', label: 'Score', value: '1,234' },
                { type: 'coin', label: 'Coins', value: '567' },
                { type: 'custom', label: 'Level', value: '42', icon: '⭐' },
              ]} 
            />
            <HUD 
              items={[
                { type: 'badge', label: 'Wins', value: '12', color: '#4caf50' },
                { type: 'coin', label: 'Losses', value: '3', color: '#f44336' },
              ]} 
              style={{ justifyContent: 'center' }}
            />
          </div>
        </Card>

        {/* Card Examples */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
          <Card
            title="Active Card"
            icon="hanger"
            background="active"
          >
            <p style={{ color: 'rgba(255, 255, 255, 0.9)', margin: 0 }}>
              This is an active card with hot pink background and yellow border.
            </p>
          </Card>

          <Card
            title="Inactive Card"
            icon="mascot"
            background="inactive"
          >
            <p style={{ color: 'rgba(255, 255, 255, 0.9)', margin: 0 }}>
              This is an inactive card with cyan background.
            </p>
          </Card>

          <Card
            title="Custom Card"
            icon="window"
            customBackground="linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)"
          >
            <p style={{ color: 'rgba(255, 255, 255, 0.9)', margin: 0 }}>
              This is a custom card with gradient background.
            </p>
          </Card>
        </div>

        {/* Interactive Elements */}
        <Card
          title="Interactive Elements"
          background="inactive"
          style={{ marginBottom: '32px' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <label className="ds-label" style={{ color: 'rgba(255, 255, 255, 0.9)', marginBottom: '12px', display: 'block' }}>
                Range Slider
              </label>
              <input
                type="range"
                min="0"
                max="100"
                defaultValue="50"
                className="ds-focus-ring"
                style={{
                  width: '100%',
                  height: '12px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  appearance: 'none',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <button 
                className="ds-pill ds-elevation-high ds-hover-lift ds-active-scale ds-focus-ring"
                style={{
                  background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '12px 24px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Primary Button
              </button>

              <button 
                className="ds-pill ds-elevation-medium ds-hover-lift ds-active-scale ds-focus-ring"
                style={{
                  background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '12px 24px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Secondary Button
              </button>

              <button 
                className="ds-pill ds-elevation-low ds-hover-lift ds-active-scale ds-focus-ring"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '12px 24px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Ghost Button
              </button>
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <a 
                href="/" 
                className="ds-label"
                style={{ color: '#42C6F0', textDecoration: 'underline' }}
              >
                ← Back to Main
              </a>
              <a 
                href="/test-race-3d" 
                className="ds-label"
                style={{ color: '#42C6F0', textDecoration: 'underline' }}
              >
                → 3D Test Page
              </a>
            </div>
          </div>
        </Card>

        {/* Typography Examples */}
        <Card
          title="Typography"
          background="inactive"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h1 className="ds-heading" style={{ color: 'white', margin: 0 }}>
              Heading Text
            </h1>
            <h2 className="ds-label" style={{ color: 'rgba(255, 255, 255, 0.9)', margin: 0 }}>
              Label Text
            </h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.8)', margin: 0 }}>
              Regular paragraph text with proper spacing and readability.
            </p>
            <p style={{ fontFamily: 'monospace', color: 'rgba(255, 255, 255, 0.7)', margin: 0 }}>
              Monospace text for code and technical content.
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
}
