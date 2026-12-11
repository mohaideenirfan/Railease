import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function TrainAnimationBackground() {
  const { isDark } = useTheme();

  return (
    <div
      className="train-animation-container"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0
      }}
      aria-hidden="true"
    >
      {/* Dynamic Sky Atmosphere & Station Skyline Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'linear-gradient(180deg, #090B10 0%, #0D1117 40%, #151922 85%, #090B10 100%)'
            : 'linear-gradient(180deg, #BAE6FD 0%, #E0F2FE 30%, #F0F9FF 65%, #F1F5F9 100%)',
          opacity: 0.98,
          transition: 'background 0.3s ease'
        }}
      />

      {/* Subtle Distant Infrastructure / Station Silhouette */}
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          bottom: '50px',
          left: 0,
          width: '100%',
          height: '140px',
          opacity: isDark ? 0.22 : 0.5,
          transition: 'opacity 0.3s ease'
        }}
      >
        <path
          d="M0,280 L0,220 L60,220 L70,180 L110,180 L120,220 L220,220 L240,160 L280,160 L300,220 L450,220 L470,140 L530,140 L550,220 L680,220 L700,170 L740,170 L760,220 L890,220 L910,150 L960,150 L980,220 L1100,220 L1120,180 L1170,180 L1190,220 L1320,220 L1340,160 L1390,160 L1410,220 L1440,220 L1440,280 Z"
          fill={isDark ? '#343B46' : '#94A3B8'}
        />
        {/* Soft signal lights */}
        <circle cx="115" cy="175" r="3" fill="#22C55E" opacity="0.9" />
        <circle cx="290" cy="155" r="3" fill="#F59E0B" opacity="0.9" />
        <circle cx="540" cy="135" r="3.5" fill={isDark ? '#E8ECF2' : '#0284C7'} opacity="0.9" />
        <circle cx="750" cy="165" r="3" fill="#22C55E" opacity="0.9" />
        <circle cx="970" cy="145" r="3.5" fill={isDark ? '#E8ECF2' : '#0284C7'} opacity="0.9" />
        <circle cx="1180" cy="175" r="3" fill="#F59E0B" opacity="0.9" />
      </svg>

      {/* Railway Tracks Layer */}
      <div
        style={{
          position: 'absolute',
          bottom: '54px',
          left: 0,
          width: '100%',
          height: '14px',
          zIndex: 1
        }}
      >
        {/* Top rail */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: 0,
            width: '100%',
            height: '2px',
            background: isDark
              ? 'linear-gradient(90deg, #343B46 0%, #C7CDD6 50%, #343B46 100%)'
              : 'linear-gradient(90deg, #64748B 0%, #0F172A 50%, #64748B 100%)',
            boxShadow: isDark ? '0 0 8px rgba(199, 205, 214, 0.4)' : '0 1px 4px rgba(15, 23, 42, 0.25)'
          }}
        />
        {/* Sleepers */}
        <div
          style={{
            position: 'absolute',
            top: '2px',
            left: 0,
            width: '100%',
            height: '8px',
            background: isDark
              ? 'repeating-linear-gradient(90deg, #1B2029 0px, #1B2029 18px, #090B10 18px, #090B10 26px)'
              : 'repeating-linear-gradient(90deg, #94A3B8 0px, #94A3B8 18px, #E2E8F0 18px, #E2E8F0 26px)',
            opacity: isDark ? 0.85 : 0.95
          }}
        />
        {/* Bottom rail */}
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            left: 0,
            width: '100%',
            height: '2px',
            background: isDark
              ? 'linear-gradient(90deg, #343B46 0%, #C7CDD6 50%, #343B46 100%)'
              : 'linear-gradient(90deg, #64748B 0%, #0F172A 50%, #64748B 100%)'
          }}
        />
      </div>

      {/* Moving Realistic High-Speed Passenger Train */}
      <div className="train-travel-track">
        <div className="modern-silver-train">
          
          {/* Locomotive Nose & Engine */}
          <div className="train-car locomotive-head">
            <div className="train-headlight-beam" />
            <div className="locomotive-glass" />
            <div className="locomotive-grill" />
            <div className="silver-metallic-shine" />
            <div className="train-red-tail-accent" />
            <div className="train-wheels">
              <span className="wheel" /><span className="wheel" /><span className="wheel" />
            </div>
          </div>

          {/* Passenger Carriage 1 (Executive) */}
          <div className="train-car passenger-coach">
            <div className="silver-roof-strip" />
            <div className="coach-windows">
              <span className="window" /><span className="window" /><span className="window" /><span className="window" /><span className="window" /><span className="window" />
            </div>
            <div className="coach-stripe-accent" />
            <div className="silver-metallic-shine" />
            <div className="train-wheels">
              <span className="wheel" /><span className="wheel" />
            </div>
          </div>

          {/* Passenger Carriage 2 */}
          <div className="train-car passenger-coach">
            <div className="silver-roof-strip" />
            <div className="coach-windows">
              <span className="window" /><span className="window" /><span className="window" /><span className="window" /><span className="window" /><span className="window" />
            </div>
            <div className="coach-stripe-accent" />
            <div className="silver-metallic-shine" />
            <div className="train-wheels">
              <span className="wheel" /><span className="wheel" />
            </div>
          </div>

          {/* Passenger Carriage 3 */}
          <div className="train-car passenger-coach">
            <div className="silver-roof-strip" />
            <div className="coach-windows">
              <span className="window" /><span className="window" /><span className="window" /><span className="window" /><span className="window" /><span className="window" />
            </div>
            <div className="coach-stripe-accent" />
            <div className="silver-metallic-shine" />
            <div className="train-wheels">
              <span className="wheel" /><span className="wheel" />
            </div>
          </div>

          {/* Passenger Carriage 4 (Rear Car) */}
          <div className="train-car passenger-coach locomotive-tail">
            <div className="silver-roof-strip" />
            <div className="coach-windows">
              <span className="window" /><span className="window" /><span className="window" /><span className="window" /><span className="window" />
            </div>
            <div className="coach-stripe-accent" />
            <div className="silver-metallic-shine" />
            <div className="rear-red-lights" />
            <div className="train-wheels">
              <span className="wheel" /><span className="wheel" /><span className="wheel" />
            </div>
          </div>

        </div>
      </div>

      {/* Atmosphere Vignette & Gradient Mask Overlay to ensure 100% text readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'radial-gradient(ellipse at 50% 35%, rgba(9, 11, 16, 0.55) 0%, rgba(9, 11, 16, 0.88) 70%, #090B10 100%)'
            : 'radial-gradient(ellipse at 50% 35%, rgba(255, 255, 255, 0.1) 0%, rgba(241, 245, 249, 0.65) 75%, #F1F5F9 100%)',
          zIndex: 2,
          transition: 'background 0.3s ease'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '90px',
          background: isDark
            ? 'linear-gradient(to bottom, transparent 0%, #090B10 100%)'
            : 'linear-gradient(to bottom, transparent 0%, #F1F5F9 100%)',
          zIndex: 2,
          transition: 'background 0.3s ease'
        }}
      />
    </div>
  );
}
