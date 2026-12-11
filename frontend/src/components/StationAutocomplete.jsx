import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, MapPin, X, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function StationAutocomplete({
  label,
  value,
  onChange,
  stations = [],
  placeholder = 'Search station by name or code',
  disabledStationCode = null,
  required = false
}) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [dropdownCoords, setDropdownCoords] = useState({ top: 0, left: 0, width: 340 });

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const portalRef = useRef(null);
  const { isDark } = useTheme();

  // Dynamically calculate viewport coordinates to float dropdown unclipped above all containers
  const updatePosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const minW = Math.max(340, rect.width);
      let calculatedLeft = rect.left + window.scrollX;
      if (rect.left + minW > window.innerWidth - 16) {
        calculatedLeft = Math.max(16, window.innerWidth - minW - 16 + window.scrollX);
      }
      setDropdownCoords({
        top: rect.bottom + window.scrollY + 6,
        left: calculatedLeft,
        width: minW
      });
    }
  };

  // Re-anchor on scroll or window resize
  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const handleScrollResize = () => updatePosition();
    window.addEventListener('scroll', handleScrollResize, true);
    window.addEventListener('resize', handleScrollResize);
    return () => {
      window.removeEventListener('scroll', handleScrollResize, true);
      window.removeEventListener('resize', handleScrollResize);
    };
  }, [isOpen]);

  // Sync display text with currently selected station code
  useEffect(() => {
    if (value && stations.length > 0) {
      const selected = stations.find(s => s.code.toUpperCase() === value.toUpperCase());
      if (selected) {
        setQuery(`${selected.name} (${selected.code})`);
      } else {
        setQuery(value);
      }
    } else if (!value) {
      setQuery('');
    }
  }, [value, stations]);

  // Close dropdown on click outside (handling portal element cleanly)
  useEffect(() => {
    const handleClickOutside = (e) => {
      const inContainer = containerRef.current && containerRef.current.contains(e.target);
      const inPortal = portalRef.current && portalRef.current.contains(e.target);
      if (!inContainer && !inPortal) {
        setIsOpen(false);
        // Reset query to selected station if user clicked away without selecting
        if (value && stations.length > 0) {
          const selected = stations.find(s => s.code.toUpperCase() === value.toUpperCase());
          if (selected) {
            setQuery(`${selected.name} (${selected.code})`);
          }
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [value, stations]);

  // Dynamic search filtering and ranking
  const getFilteredStations = () => {
    const q = (query || '').trim().toLowerCase();

    // If query matches the currently selected station name/code exactly, show top prioritized stations
    const isExactSelection = value && stations.some(s => s.code.toUpperCase() === value.toUpperCase() && `${s.name} (${s.code})`.toLowerCase() === q);

    if (!q || isExactSelection) {
      return stations
        .filter(s => s.code !== disabledStationCode)
        .slice(0, 10);
    }

    const matches = stations.filter(s => {
      if (s.code === disabledStationCode) return false;
      const codeMatch = s.code.toLowerCase().includes(q);
      const nameMatch = s.name.toLowerCase().includes(q);
      const cityMatch = s.city.toLowerCase().includes(q);
      const stateMatch = s.state.toLowerCase().includes(q);
      return codeMatch || nameMatch || cityMatch || stateMatch;
    });

    // Ranking algorithm:
    // 1. Exact code match
    // 2. Exact city or station name match
    // 3. Station code starts with query
    // 4. Tamil Nadu & Kerala stations prioritized
    // 5. Alphabetical
    matches.sort((a, b) => {
      const aCodeExact = a.code.toLowerCase() === q;
      const bCodeExact = b.code.toLowerCase() === q;
      if (aCodeExact && !bCodeExact) return -1;
      if (!aCodeExact && bCodeExact) return 1;

      const aCodeStart = a.code.toLowerCase().startsWith(q);
      const bCodeStart = b.code.toLowerCase().startsWith(q);
      if (aCodeStart && !bCodeStart) return -1;
      if (!aCodeStart && bCodeStart) return 1;

      const aSouth = a.state === 'Tamil Nadu' || a.state === 'Kerala';
      const bSouth = b.state === 'Tamil Nadu' || b.state === 'Kerala';
      if (aSouth && !bSouth) return -1;
      if (!aSouth && bSouth) return 1;

      return a.name.localeCompare(b.name);
    });

    return matches.slice(0, 14);
  };

  const filtered = getFilteredStations();

  const handleSelect = (station) => {
    onChange(station.code);
    setQuery(`${station.name} (${station.code})`);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setQuery('');
    inputRef.current?.focus();
    setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        updatePosition();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev < filtered.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : filtered.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[highlightedIndex]) {
        handleSelect(filtered[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Helper to highlight matching text
  const highlightMatch = (text, q) => {
    if (!q || !text) return text;
    const cleanQ = q.trim().toLowerCase();
    const index = text.toLowerCase().indexOf(cleanQ);
    if (index === -1) return text;
    return (
      <>
        {text.slice(0, index)}
        <span style={{
          color: isDark ? '#FFFFFF' : '#0F172A',
          background: isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(2, 132, 199, 0.25)',
          borderRadius: '3px',
          padding: '1px 3px',
          fontWeight: '800'
        }}>
          {text.slice(index, index + cleanQ.length)}
        </span>
        {text.slice(index + cleanQ.length)}
      </>
    );
  };

  return (
    <div
      className="form-group station-autocomplete-wrapper"
      ref={containerRef}
      style={{ position: 'relative' }}
    >
      {label && <label className="form-label">{label}</label>}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <MapPin
          size={18}
          style={{
            position: 'absolute',
            left: '12px',
            color: 'var(--accent-cyan, #0284c7)',
            pointerEvents: 'none',
            zIndex: 2
          }}
        />
        
        <input
          ref={inputRef}
          type="text"
          className="form-input"
          style={{
            paddingLeft: '38px',
            paddingRight: query ? '34px' : '14px',
            background: 'var(--input-bg, #11141A)',
            borderColor: isOpen ? 'var(--border-focus, #38bdf8)' : 'var(--input-border, #334155)',
            color: 'var(--input-text, #F8FAFC)',
            fontSize: '0.92rem',
            fontWeight: '600',
            height: '42px',
            boxShadow: isOpen ? '0 0 0 3px rgba(56, 189, 248, 0.2)' : 'none'
          }}
          placeholder={placeholder}
          value={query}
          onFocus={() => {
            updatePosition();
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            updatePosition();
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          required={required}
          autoComplete="off"
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: 'absolute',
              right: '10px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted, #94A3B8)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px',
              borderRadius: '50%',
              zIndex: 2
            }}
            title="Clear station"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Dropdown Suggestions Panel via React Portal — Completely Unclipped by Overflow or Stacking Contexts */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={portalRef}
          className="station-suggestions-dropdown"
          style={{
            position: 'absolute',
            top: `${dropdownCoords.top}px`,
            left: `${dropdownCoords.left}px`,
            width: `${dropdownCoords.width}px`,
            minWidth: '340px',
            maxWidth: '480px',
            zIndex: 9999999,
            background: isDark ? '#151B26' : '#FFFFFF',
            border: isDark ? '1.5px solid #334155' : '1.5px solid #CBD5E1',
            borderRadius: '12px',
            boxShadow: isDark
              ? '0 20px 48px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(56, 189, 248, 0.15)'
              : '0 20px 48px rgba(15, 23, 42, 0.16)',
            maxHeight: '340px',
            overflowY: 'auto'
          }}
        >
          {filtered.length === 0 ? (
            <div style={{
              padding: '1.25rem',
              textAlign: 'center',
              color: isDark ? '#94A3B8' : '#64748B',
              fontSize: '0.88rem'
            }}>
              No railway stations found matching "{query}"
            </div>
          ) : (
            <div>
              {/* Dropdown Category Header */}
              <div style={{
                padding: '0.6rem 1rem',
                fontSize: '0.72rem',
                fontWeight: '800',
                letterSpacing: '0.06em',
                color: isDark ? '#38BDF8' : '#0284C7',
                borderBottom: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                background: isDark ? '#1E293B' : '#F1F5F9',
                textTransform: 'uppercase'
              }}>
                {query.trim().length > 0 ? 'MATCHING STATIONS' : 'POPULAR & SOUTH INDIAN HUBS'}
              </div>

              {filtered.map((s, idx) => {
                const isSelected = value && value.toUpperCase() === s.code.toUpperCase();
                const isHighlighted = idx === highlightedIndex;
                const isSouth = s.state === 'Tamil Nadu' || s.state === 'Kerala';

                return (
                  <div
                    key={s.code}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleSelect(s)}
                    style={{
                      padding: '0.75rem 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      background: isHighlighted
                        ? (isDark ? '#243447' : '#F0F9FF')
                        : isSelected
                        ? (isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(2, 132, 199, 0.08)')
                        : 'transparent',
                      borderLeft: isHighlighted
                        ? (isDark ? '3px solid #38BDF8' : '3px solid #0284C7')
                        : '3px solid transparent',
                      borderBottom: isDark ? '1px solid rgba(51, 65, 85, 0.5)' : '1px solid #F1F5F9',
                      transition: 'all 0.12s ease'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                        {/* High-Contrast Station Name */}
                        <span style={{
                          fontSize: '0.94rem',
                          fontWeight: '700',
                          color: isDark ? '#F8FAFC' : '#0F172A'
                        }}>
                          {highlightMatch(s.name, query)}
                        </span>
                        
                        {/* High-Contrast Station Code Badge: #38BDF8 bg with #082F49 text */}
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: '800',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '5px',
                          background: isDark ? '#38BDF8' : '#0284C7',
                          color: isDark ? '#082F49' : '#FFFFFF',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)'
                        }}>
                          {s.code}
                        </span>

                        {/* State Name: #22C55E */}
                        {isSouth && (
                          <span style={{
                            fontSize: '0.72rem',
                            color: isDark ? '#22C55E' : '#16A34A',
                            fontWeight: '700',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px'
                          }}>
                            • {s.state}
                          </span>
                        )}
                      </div>

                      {/* Secondary Station Details: #CBD5E1 */}
                      <div style={{
                        fontSize: '0.8rem',
                        color: isDark ? '#CBD5E1' : '#475569',
                        marginTop: '0.2rem',
                        fontWeight: '500'
                      }}>
                        {s.city}, {s.state} • Platforms: {s.platform_count || 6}
                      </div>
                    </div>

                    {isSelected && (
                      <div style={{
                        background: isDark ? 'rgba(34, 197, 94, 0.2)' : 'rgba(22, 163, 74, 0.15)',
                        borderRadius: '50%',
                        padding: '4px',
                        display: 'flex'
                      }}>
                        <Check size={16} color={isDark ? '#22C55E' : '#16A34A'} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
