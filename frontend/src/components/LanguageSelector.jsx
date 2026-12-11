import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function LanguageSelector() {
  const { language, currentLanguage, languages, setLanguage } = useLanguage();
  const { isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.45rem 0.8rem',
          background: isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF',
          border: `1px solid ${isDark ? 'var(--border-color, #334155)' : '#CBD5E1'}`,
          borderRadius: 'var(--radius-sm, 8px)',
          color: isDark ? '#F8FAFC' : '#0F172A',
          fontSize: '0.88rem',
          fontWeight: '700',
          cursor: 'pointer',
          boxShadow: isDark ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.05)',
          transition: 'all 0.2s ease'
        }}
        title="Change Language"
        aria-label="Select Language"
      >
        <Globe size={16} color={isDark ? 'var(--accent-cyan, #38bdf8)' : '#0284C7'} />
        <span style={{ color: isDark ? '#F8FAFC' : '#0F172A', fontWeight: '700' }}>
          {currentLanguage.native}
        </span>
        <ChevronDown
          size={14}
          color={isDark ? '#CBD5E1' : '#475569'}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s ease'
          }}
        />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            zIndex: 1100,
            width: '230px',
            maxHeight: '340px',
            overflowY: 'auto',
            background: isDark ? '#151922' : '#FFFFFF',
            border: `1.5px solid ${isDark ? '#334155' : '#CBD5E1'}`,
            borderRadius: '10px',
            boxShadow: isDark
              ? '0 12px 32px rgba(0, 0, 0, 0.8)'
              : '0 12px 32px rgba(15, 23, 42, 0.15)',
            padding: '0.35rem 0'
          }}
        >
          <div style={{
            padding: '0.45rem 0.85rem',
            fontSize: '0.72rem',
            fontWeight: '800',
            letterSpacing: '0.05em',
            color: isDark ? '#38BDF8' : '#0284C7',
            borderBottom: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0'}`,
            background: isDark ? 'rgba(56, 189, 248, 0.08)' : '#F8FAFC',
            marginBottom: '0.2rem'
          }}>
            SELECT LANGUAGE / ভাষা
          </div>

          {languages.map(lang => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.85rem',
                  background: isSelected
                    ? (isDark ? 'rgba(56, 189, 248, 0.14)' : '#F0F9FF')
                    : 'transparent',
                  border: 'none',
                  borderLeft: isSelected
                    ? (isDark ? '3px solid #38BDF8' : '3px solid #0284C7')
                    : '3px solid transparent',
                  color: isSelected
                    ? (isDark ? '#FFFFFF' : '#0284C7')
                    : (isDark ? '#E2E8F0' : '#1E293B'),
                  fontSize: '0.88rem',
                  fontWeight: isSelected ? '800' : '600',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = isDark ? 'rgba(255, 255, 255, 0.06)' : '#F8FAFC';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <div>
                  <span style={{ fontWeight: '700' }}>{lang.native}</span>
                  {lang.name !== lang.native && (
                    <span style={{
                      fontSize: '0.75rem',
                      color: isDark ? '#94A3B8' : '#64748B',
                      marginLeft: '0.45rem',
                      fontWeight: '500'
                    }}>
                      ({lang.name})
                    </span>
                  )}
                </div>
                {isSelected && (
                  <Check size={16} color={isDark ? '#22C55E' : '#16A34A'} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
