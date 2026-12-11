import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, AlertCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { getBookingWindow, validateDateRange } from '../utils/dateUtils';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function DatePicker({
  value,
  onChange,
  label = 'Journey Date',
  required = true,
  disabled = false,
  error = null
}) {
  const { isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [manualInput, setManualInput] = useState(value || '');
  const [validationError, setValidationError] = useState('');
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 300 });

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const portalRef = useRef(null);

  // Compute dynamic booking window (exactly from today up to 12 months ahead)
  const bookingWindow = getBookingWindow();
  const { minDateStr, maxDateStr, minYear, maxYear, minMonth, maxMonth } = bookingWindow;

  // Initial calendar view: focus on selected value or today
  const getInitialView = () => {
    if (value) {
      const parts = value.split('-').map(Number);
      if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return { year: parts[0], month: parts[1] - 1 };
      }
    }
    const today = new Date();
    return { year: today.getFullYear(), month: today.getMonth() };
  };

  const [viewDate, setViewDate] = useState(getInitialView);

  // Sync manual input when external value prop changes
  useEffect(() => {
    if (value) {
      setManualInput(value);
      const check = validateDateRange(value);
      if (!check.valid) {
        setValidationError(check.error);
      } else {
        setValidationError('');
      }
    }
  }, [value]);

  // Recalculate viewport coordinates for floating unclipped calendar popover
  const updatePosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const calWidth = 320;
      let left = rect.left + window.scrollX;
      if (rect.left + calWidth > window.innerWidth - 16) {
        left = Math.max(16, window.innerWidth - calWidth - 16 + window.scrollX);
      }
      setCoords({
        top: rect.bottom + window.scrollY + 6,
        left: left,
        width: calWidth
      });
    }
  };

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

  // Close calendar popover on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      const inContainer = containerRef.current && containerRef.current.contains(e.target);
      const inPortal = portalRef.current && portalRef.current.contains(e.target);
      if (!inContainer && !inPortal) {
        setIsOpen(false);
        // On blur/click outside, if manual input is invalid, reset to valid value
        if (manualInput) {
          const check = validateDateRange(manualInput);
          if (!check.valid) {
            setValidationError(check.error);
            // Don't leave invalid dates silently
          } else {
            setValidationError('');
          }
        }
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [manualInput, value]);

  // Navigate months within the strict 12-month window
  const canGoPrev = !(viewDate.year === minYear && viewDate.month <= minMonth);
  const canGoNext = !(viewDate.year === maxYear && viewDate.month >= maxMonth);

  const handlePrevMonth = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canGoPrev) return;
    setViewDate(prev => {
      if (prev.month === 0) {
        return { year: prev.year - 1, month: 11 };
      }
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const handleNextMonth = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canGoNext) return;
    setViewDate(prev => {
      if (prev.month === 11) {
        return { year: prev.year + 1, month: 0 };
      }
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const handleYearChange = (newYear) => {
    const yr = Number(newYear);
    let m = viewDate.month;
    // Clamp month if out of bounds for the selected year
    if (yr === minYear && m < minMonth) {
      m = minMonth;
    } else if (yr === maxYear && m > maxMonth) {
      m = maxMonth;
    }
    setViewDate({ year: yr, month: m });
  };

  const handleMonthChange = (newMonth) => {
    setViewDate({ year: viewDate.year, month: Number(newMonth) });
  };

  // Select a calendar day
  const handleSelectDay = (day) => {
    const mm = String(viewDate.month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const dateStr = `${viewDate.year}-${mm}-${dd}`;

    const check = validateDateRange(dateStr);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    setValidationError('');
    setManualInput(dateStr);
    onChange(dateStr);
    setIsOpen(false);
  };

  // Manual typing handler with instant validation
  const handleInputChange = (e) => {
    const text = e.target.value;
    setManualInput(text);

    if (!text.trim()) {
      setValidationError('Journey date is required.');
      return;
    }

    if (text.length === 10) {
      const check = validateDateRange(text);
      if (!check.valid) {
        setValidationError(check.error);
      } else {
        setValidationError('');
        onChange(text);
        const parts = text.split('-').map(Number);
        setViewDate({ year: parts[0], month: parts[1] - 1 });
      }
    } else {
      setValidationError('');
    }
  };

  const handleInputBlur = () => {
    if (manualInput) {
      const check = validateDateRange(manualInput);
      if (!check.valid) {
        setValidationError(check.error);
      } else {
        setValidationError('');
        onChange(manualInput);
      }
    }
  };

  // Compute days in the current month view
  const daysInMonth = new Date(viewDate.year, viewDate.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewDate.year, viewDate.month, 1).getDay();

  // Permitted years: only minYear and maxYear (no unrestricted future years!)
  const permittedYears = Array.from(new Set([minYear, maxYear]));

  return (
    <div className="form-group date-picker-wrapper" ref={containerRef} style={{ position: 'relative' }}>
      {label && (
        <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>
          {label}
        </label>
      )}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <CalendarIcon
          size={18}
          color={isDark ? 'var(--accent-cyan, #38bdf8)' : '#0284C7'}
          style={{
            position: 'absolute',
            left: '12px',
            pointerEvents: 'none',
            zIndex: 2
          }}
        />

        <input
          ref={inputRef}
          type="text"
          className="form-input"
          value={manualInput}
          placeholder="YYYY-MM-DD"
          maxLength={10}
          disabled={disabled}
          required={required}
          onClick={() => {
            if (!disabled) {
              updatePosition();
              setIsOpen(true);
            }
          }}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          style={{
            paddingLeft: '38px',
            paddingRight: '12px',
            height: '42px',
            fontSize: '0.92rem',
            fontWeight: '600',
            letterSpacing: '0.02em',
            background: 'var(--input-bg)',
            borderColor: validationError || error
              ? 'var(--accent-rose, #EF4444)'
              : isOpen
              ? 'var(--border-focus, #38bdf8)'
              : 'var(--input-border)',
            color: 'var(--input-text)',
            cursor: disabled ? 'not-allowed' : 'pointer'
          }}
          autoComplete="off"
        />
      </div>

      {/* Validation Error Message */}
      {(validationError || error) && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: '0.75rem',
          color: '#EF4444',
          marginTop: '0.3rem',
          fontWeight: '600'
        }}>
          <AlertCircle size={13} style={{ flexShrink: 0 }} />
          <span>{validationError || error}</span>
        </div>
      )}

      {/* 12-Month Advance Calendar Popover via Portal — Unclipped */}
      {isOpen && !disabled && typeof document !== 'undefined' && createPortal(
        <div
          ref={portalRef}
          className="railease-calendar-popover"
          style={{
            position: 'absolute',
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            zIndex: 9999999,
            background: isDark ? '#151B26' : '#FFFFFF',
            border: `1.5px solid ${isDark ? '#334155' : '#CBD5E1'}`,
            borderRadius: '14px',
            boxShadow: isDark
              ? '0 20px 48px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(56, 189, 248, 0.15)'
              : '0 20px 48px rgba(15, 23, 42, 0.16)',
            padding: '1rem',
            userSelect: 'none'
          }}
        >
          {/* Calendar Header with Constrained Month/Year Selectors */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.85rem',
            gap: '0.5rem'
          }}>
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrev}
              style={{
                background: 'transparent',
                border: 'none',
                color: canGoPrev ? (isDark ? '#F8FAFC' : '#0F172A') : (isDark ? '#475569' : '#CBD5E1'),
                cursor: canGoPrev ? 'pointer' : 'not-allowed',
                padding: '4px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title={canGoPrev ? 'Previous Month' : 'Past months not selectable'}
            >
              <ChevronLeft size={20} />
            </button>

            {/* Constrained Month & Year Selectors */}
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <select
                value={viewDate.month}
                onChange={e => handleMonthChange(e.target.value)}
                style={{
                  background: isDark ? '#1E293B' : '#F1F5F9',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  border: `1px solid ${isDark ? '#334155' : '#CBD5E1'}`,
                  borderRadius: '6px',
                  padding: '3px 6px',
                  fontSize: '0.82rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {MONTH_NAMES.map((mName, idx) => {
                  const isMonthDisabled =
                    (viewDate.year === minYear && idx < minMonth) ||
                    (viewDate.year === maxYear && idx > maxMonth);

                  return (
                    <option key={idx} value={idx} disabled={isMonthDisabled}>
                      {mName} {isMonthDisabled ? '(N/A)' : ''}
                    </option>
                  );
                })}
              </select>

              <select
                value={viewDate.year}
                onChange={e => handleYearChange(e.target.value)}
                style={{
                  background: isDark ? '#1E293B' : '#F1F5F9',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  border: `1px solid ${isDark ? '#334155' : '#CBD5E1'}`,
                  borderRadius: '6px',
                  padding: '3px 6px',
                  fontSize: '0.82rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {permittedYears.map(yr => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={!canGoNext}
              style={{
                background: 'transparent',
                border: 'none',
                color: canGoNext ? (isDark ? '#F8FAFC' : '#0F172A') : (isDark ? '#475569' : '#CBD5E1'),
                cursor: canGoNext ? 'pointer' : 'not-allowed',
                padding: '4px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title={canGoNext ? 'Next Month' : 'Dates beyond 12 months disabled'}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Weekday Labels */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '2px',
            marginBottom: '0.4rem',
            textAlign: 'center'
          }}>
            {WEEK_DAYS.map((day, i) => (
              <span
                key={i}
                style={{
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  color: i === 0 ? '#EF4444' : (isDark ? '#94A3B8' : '#64748B')
                }}
              >
                {day}
              </span>
            ))}
          </div>

          {/* Day Grid with Strict 12-Month Period Boundary Enforcement */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '3px'
          }}>
            {/* Blank offset days for previous month */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`blank-${i}`} style={{ height: '34px' }} />
            ))}

            {/* Days in Month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const mm = String(viewDate.month + 1).padStart(2, '0');
              const dd = String(day).padStart(2, '0');
              const dateStr = `${viewDate.year}-${mm}-${dd}`;

              const isPast = dateStr < minDateStr;
              const isBeyond12Months = dateStr > maxDateStr;
              const isDisabled = isPast || isBeyond12Months;
              const isSelected = dateStr === value;
              const isToday = dateStr === minDateStr;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelectDay(day)}
                  style={{
                    height: '34px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '8px',
                    border: isSelected
                      ? 'none'
                      : isToday
                      ? `1.5px solid ${isDark ? '#38BDF8' : '#0284C7'}`
                      : '1px solid transparent',
                    background: isSelected
                      ? (isDark ? '#38BDF8' : '#0284C7')
                      : isToday
                      ? (isDark ? 'rgba(56, 189, 248, 0.12)' : '#F0F9FF')
                      : 'transparent',
                    color: isSelected
                      ? (isDark ? '#090B10' : '#FFFFFF')
                      : isDisabled
                      ? (isDark ? '#475569' : '#CBD5E1')
                      : (isDark ? '#F8FAFC' : '#0F172A'),
                    fontWeight: isSelected || isToday ? '800' : '600',
                    fontSize: '0.84rem',
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    opacity: isDisabled ? 0.35 : 1,
                    transition: 'all 0.15s ease'
                  }}
                  title={
                    isPast
                      ? 'Past date (Cannot book in the past)'
                      : isBeyond12Months
                      ? 'Exceeds maximum 12-month advance booking window'
                      : dateStr
                  }
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
