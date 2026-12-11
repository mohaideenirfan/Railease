import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Filter,
  ArrowUpDown,
  Clock,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Info,
  Train,
  Star,
  Search,
  ArrowRightLeft,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  MapPin
} from 'lucide-react';
import api from '../utils/api';
import StationAutocomplete from '../components/StationAutocomplete';
import DatePicker from '../components/DatePicker';
import { validateDateRange } from '../utils/dateUtils';

export default function SearchResultsPage({ toast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);

  const paramFrom = searchParams.get('from') || '';
  const paramTo = searchParams.get('to') || '';
  const paramDate = searchParams.get('date') || '';
  const paramClass = searchParams.get('class') || 'ALL';
  const paramQuota = searchParams.get('quota') || 'General';

  const getTodayStr = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayStr = getTodayStr();

  // Station Directory for Autocomplete
  const [stations, setStations] = useState([]);

  // Search Form State
  const [fromStation, setFromStation] = useState(paramFrom);
  const [toStation, setToStation] = useState(paramTo);
  const [journeyDate, setJourneyDate] = useState(() => {
    if (paramDate) return paramDate;
    const d = new Date();
    d.setDate(d.getDate() + 2);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [travelClass, setTravelClass] = useState(paramClass);
  const [quota, setQuota] = useState(paramQuota);

  // Search Results & Execution State
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(Boolean(paramFrom && paramTo));
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedTrainDetails, setSelectedTrainDetails] = useState(null);

  // Filter States
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [selectedTrainTypeFilter, setSelectedTrainTypeFilter] = useState('ALL');
  const [selectedDepartureSlot, setSelectedDepartureSlot] = useState('ALL');
  const [selectedArrivalSlot, setSelectedArrivalSlot] = useState('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortBy, setSortBy] = useState('earliest'); // earliest, cheapest, fastest

  // Load all stations once on mount
  useEffect(() => {
    api.get('/stations')
      .then(res => setStations(res.data))
      .catch(() => {});
  }, []);

  // Sync state if URL query params change
  useEffect(() => {
    if (paramFrom && paramTo) {
      setFromStation(paramFrom);
      setToStation(paramTo);
      if (paramDate) setJourneyDate(paramDate);
      if (paramClass) setTravelClass(paramClass);
      if (paramQuota) setQuota(paramQuota);
      executeSearch(paramFrom, paramTo, paramDate || journeyDate, paramClass || 'ALL', paramQuota || 'General');
    } else {
      setHasSearched(false);
      setTrains([]);
      setErrorMessage(null);
      setLoading(false);
    }
  }, [location.search]);

  // Execute API Search
  const executeSearch = (src, dst, dDate, tClass, tQuota) => {
    if (!src || !dst) {
      setHasSearched(false);
      setTrains([]);
      return;
    }

    if (src.trim().toUpperCase() === dst.trim().toUpperCase()) {
      setLoading(false);
      setHasSearched(true);
      setTrains([]);
      const err = 'Source and Destination stations cannot be the same.';
      setErrorMessage(err);
      toast(err, 'error');
      return;
    }

    setLoading(true);
    setHasSearched(true);
    setErrorMessage(null);

    const queryUrl = `/trains/search?from=${encodeURIComponent(src.trim().toUpperCase())}&to=${encodeURIComponent(dst.trim().toUpperCase())}&date=${encodeURIComponent(dDate)}&travelClass=${encodeURIComponent(tClass)}&quota=${encodeURIComponent(tQuota)}`;

    api.get(queryUrl)
      .then(res => {
        setTrains(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setLoading(false);
        setTrains([]);
        const backendError = err.response?.data?.error || 'Failed to search trains. Please check station selections.';
        setErrorMessage(backendError);
        toast(backendError, 'error');
      });
  };

  // Form Submission
  const handleFormSubmit = (e) => {
    if (e) e.preventDefault();

    if (!fromStation || !fromStation.trim()) {
      toast('Please select a valid From Station from the suggestions.', 'error');
      return;
    }
    if (!toStation || !toStation.trim()) {
      toast('Please select a valid To Station from the suggestions.', 'error');
      return;
    }
    if (fromStation.trim().toUpperCase() === toStation.trim().toUpperCase()) {
      const err = 'Source and Destination stations cannot be the same.';
      setErrorMessage(err);
      toast(err, 'error');
      return;
    }

    const dateCheck = validateDateRange(journeyDate);
    if (!dateCheck.valid) {
      setErrorMessage(dateCheck.error);
      toast(dateCheck.error, 'error');
      return;
    }

    // Update URL query parameters to reflect the manual search
    navigate(`/search?from=${encodeURIComponent(fromStation.trim().toUpperCase())}&to=${encodeURIComponent(toStation.trim().toUpperCase())}&date=${encodeURIComponent(journeyDate)}&class=${encodeURIComponent(travelClass)}&quota=${encodeURIComponent(quota)}`);
  };

  const handleSwap = () => {
    const temp = fromStation;
    setFromStation(toStation);
    setToStation(temp);
  };

  const handleQuickRoute = (src, dst) => {
    setFromStation(src);
    setToStation(dst);
    navigate(`/search?from=${src}&to=${dst}&date=${journeyDate}&class=${travelClass}&quota=${quota}`);
  };

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const renderRunningDays = (runningDaysStr, selectedDay) => {
    const isDaily = (runningDaysStr || '').toLowerCase().includes('daily') || (runningDaysStr || '').split(',').length >= 7;
    return (
      <div style={{ display: 'inline-flex', gap: '3px', alignItems: 'center' }}>
        {DAYS.map(d => {
          const active = isDaily || (runningDaysStr || '').includes(d);
          const isCurrentSearchDay = selectedDay && selectedDay.toLowerCase().startsWith(d.toLowerCase());
          return (
            <span
              key={d}
              style={{
                fontSize: '0.68rem',
                fontWeight: '700',
                padding: '2px 5px',
                borderRadius: '4px',
                background: active ? (isCurrentSearchDay ? '#38bdf8' : 'rgba(199, 205, 214, 0.2)') : 'rgba(255, 255, 255, 0.05)',
                color: active ? (isCurrentSearchDay ? '#090B10' : '#E8ECF2') : '#64748b',
                border: isCurrentSearchDay ? '1px solid #38bdf8' : 'none'
              }}
              title={active ? `Runs on ${d}` : `Does not run on ${d}`}
            >
              {d[0]}
            </span>
          );
        })}
      </div>
    );
  };

  const getTimeSlot = (timeStr) => {
    if (!timeStr) return 'MORNING';
    const hour = parseInt(timeStr.split(':')[0], 10);
    if (hour < 6) return 'EARLY_MORNING';
    if (hour < 12) return 'MORNING';
    if (hour < 18) return 'AFTERNOON';
    return 'NIGHT';
  };

  // Filter & Sort Logic
  const filteredTrains = trains.filter(t => {
    if (selectedTrainTypeFilter !== 'ALL' && t.train_type !== selectedTrainTypeFilter) return false;
    if (selectedClassFilter !== 'ALL' && !t.classes.includes(selectedClassFilter)) return false;
    if (selectedDepartureSlot !== 'ALL' && getTimeSlot(t.departure_time) !== selectedDepartureSlot) return false;
    if (selectedArrivalSlot !== 'ALL' && getTimeSlot(t.arrival_time) !== selectedArrivalSlot) return false;
    if (searchKeyword.trim()) {
      const q = searchKeyword.trim().toLowerCase();
      const numMatch = (t.train_number || '').toLowerCase().includes(q);
      const nameMatch = (t.train_name || '').toLowerCase().includes(q);
      if (!numMatch && !nameMatch) return false;
    }
    return true;
  }).sort((a, b) => {
    if (a.runs_on_selected_date !== b.runs_on_selected_date) {
      return a.runs_on_selected_date ? -1 : 1;
    }
    if (sortBy === 'cheapest') {
      const minFareA = Math.min(...(a.available_classes || []).map(c => c.fare));
      const minFareB = Math.min(...(b.available_classes || []).map(c => c.fare));
      return minFareA - minFareB;
    }
    if (sortBy === 'fastest') {
      return parseInt(a.duration, 10) - parseInt(b.duration, 10);
    }
    return (a.departure_time || '').localeCompare(b.departure_time || '');
  });

  const handleBookNow = (train, classObj) => {
    if (!train.runs_on_selected_date) {
      toast(`Note: ${train.train_name} operates on: ${train.running_days}. Journey date has been set.`, 'warning');
    }
    navigate(`/booking?train_id=${train.id}&from=${fromStation}&to=${toStation}&date=${journeyDate}&class=${classObj.class_code}&quota=${quota}`);
  };

  const openRouteModal = (trainId) => {
    api.get(`/trains/${trainId}`)
      .then(res => setSelectedTrainDetails(res.data))
      .catch(() => toast('Failed to load train route', 'error'));
  };

  const getStationLabel = (code) => {
    if (!code) return '';
    const s = stations.find(st => st.code.toUpperCase() === code.toUpperCase());
    return s ? `${s.name} (${s.code})` : code;
  };

  const popularQuickRoutes = [
    { from: 'MAS', to: 'CBE', label: 'Chennai → Coimbatore' },
    { from: 'MS', to: 'MDU', label: 'Chennai → Madurai' },
    { from: 'MS', to: 'PDY', label: 'Chennai → Puducherry' },
    { from: 'PDY', to: 'SBC', label: 'Puducherry → Bengaluru' },
    { from: 'CBE', to: 'ERS', label: 'Coimbatore → Ernakulam' },
    { from: 'TVC', to: 'CLT', label: 'Trivandrum → Kozhikode' },
    { from: 'MAS', to: 'NDLS', label: 'Chennai → New Delhi' },
    { from: 'ERS', to: 'SBC', label: 'Ernakulam → Bengaluru' }
  ];

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      
      {/* 1. TOP INTERACTIVE SEARCH FORM PANEL */}
      <div
        className="glass-card"
        style={{
          padding: '1.75rem',
          marginBottom: '2rem',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-md)',
          position: 'relative',
          zIndex: 50,
          overflow: 'visible'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: 'rgba(56, 189, 248, 0.15)', padding: '6px', borderRadius: '8px', display: 'flex' }}>
              <Train size={20} color="var(--accent-cyan)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0 }}>Train Route Search</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>Search any direct or intermediate station across Indian Railways</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} style={{ position: 'relative', zIndex: 60, overflow: 'visible' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(200px, 1.2fr) 44px minmax(200px, 1.2fr) minmax(140px, 0.9fr) minmax(130px, 0.8fr) minmax(120px, 0.8fr) auto',
            gap: '0.85rem',
            alignItems: 'end',
            overflow: 'visible'
          }}>
            
            {/* From Station */}
            <StationAutocomplete
              label="From Station"
              value={fromStation}
              onChange={setFromStation}
              stations={stations}
              disabledStationCode={toStation}
              placeholder="e.g. Chennai Central (MAS)"
              required
            />

            {/* Swap Button */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
              <button
                type="button"
                onClick={handleSwap}
                className="btn btn-secondary"
                style={{
                  borderRadius: '50%',
                  width: '42px',
                  height: '42px',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)'
                }}
                title="Swap Source and Destination"
              >
                <ArrowRightLeft size={16} color="var(--accent-cyan)" />
              </button>
            </div>

            {/* To Station */}
            <StationAutocomplete
              label="To Station"
              value={toStation}
              onChange={setToStation}
              stations={stations}
              disabledStationCode={fromStation}
              placeholder="e.g. Coimbatore (CBE)"
              required
            />

            {/* Journey Date with Strict 12-Month Advance Booking Restriction */}
            <div style={{ marginBottom: 0, minWidth: '160px' }}>
              <DatePicker
                label="Journey Date"
                value={journeyDate}
                onChange={setJourneyDate}
                required
              />
            </div>

            {/* Travel Class */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>Class</label>
              <select
                className="form-select"
                value={travelClass}
                onChange={e => setTravelClass(e.target.value)}
                style={{ height: '42px', fontSize: '0.88rem' }}
              >
                <option value="ALL">All Classes</option>
                <option value="1A">1A - First AC</option>
                <option value="2A">2A - AC 2 Tier</option>
                <option value="3A">3A - AC 3 Tier</option>
                <option value="3E">3E - AC Economy</option>
                <option value="SL">SL - Sleeper</option>
                <option value="CC">CC - AC Chair Car</option>
                <option value="EC">EC - Executive CC</option>
                <option value="2S">2S - Second Sitting</option>
              </select>
            </div>

            {/* Quota */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>Quota</label>
              <select
                className="form-select"
                value={quota}
                onChange={e => setQuota(e.target.value)}
                style={{ height: '42px', fontSize: '0.88rem' }}
              >
                <option value="General">General</option>
                <option value="Tatkal">Tatkal</option>
                <option value="Ladies">Ladies</option>
                <option value="Lower Berth">Lower Berth</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                height: '42px',
                padding: '0 1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: '700',
                whiteSpace: 'nowrap'
              }}
            >
              <Search size={16} /> Search Trains
            </button>

          </div>
        </form>
      </div>

      {/* 2. ERROR BANNER (When search fails validation) */}
      {errorMessage && (
        <div
          className="glass-card"
          style={{
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
            borderLeft: '4px solid #ef4444',
            background: 'rgba(239, 68, 68, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={24} color="#ef4444" />
            <div>
              <div style={{ fontWeight: '700', color: '#fca5a5' }}>Search Error</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{errorMessage}</div>
            </div>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setErrorMessage(null);
              setFromStation('MAS');
              setToStation('CBE');
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      )}

      {/* 3. INITIAL STATE: GUIDELINES & POPULAR QUICK ROUTES (When user has not searched yet) */}
      {!hasSearched && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--bg-card)' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(56, 189, 248, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem auto',
              border: '1px solid rgba(56, 189, 248, 0.3)'
            }}>
              <Search size={28} color="var(--accent-cyan)" />
            </div>
            
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Find Trains for Your Journey</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '640px', margin: '0 auto 1.75rem auto', lineHeight: '1.6' }}>
              Select your <strong>From Station</strong>, <strong>To Station</strong>, and <strong>Journey Date</strong> in the search box above and click <strong>Search Trains</strong> to view available train services, live seat availability, and fare options.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
              textAlign: 'left',
              marginTop: '1.5rem',
              padding: '1.25rem',
              background: 'var(--bg-secondary, rgba(255, 255, 255, 0.02))',
              borderRadius: '8px',
              border: '1px solid var(--border-color)'
            }}>
              <div>
                <div style={{ fontWeight: '700', color: 'var(--accent-cyan)', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  ✓ Direct & Intermediate Routes
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Search any station along the route. Intermediate stops show accurate boarding timings and durations.
                </div>
              </div>
              <div>
                <div style={{ fontWeight: '700', color: 'var(--accent-cyan)', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  ✓ 90+ Connected Stations
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Comprehensive coverage of Tamil Nadu, Kerala, South India, and All-India express & superfast corridors.
                </div>
              </div>
              <div>
                <div style={{ fontWeight: '700', color: 'var(--accent-cyan)', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  ✓ Operating Days Tracking
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Day indicators highlight running days and validate your selected travel date.
                </div>
              </div>
            </div>
          </div>

          {/* Quick Select Popular Routes */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontWeight: '700' }}>
              <Sparkles size={18} color="var(--accent-cyan)" /> Quick-Fill Popular Routes
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {popularQuickRoutes.map(qr => (
                <button
                  key={`${qr.from}-${qr.to}`}
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleQuickRoute(qr.from, qr.to)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--border-color)',
                    padding: '0.5rem 0.9rem'
                  }}
                >
                  <MapPin size={13} color="var(--accent-cyan)" />
                  {qr.label}
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 4. ACTIVE SEARCH RESULTS SECTION */}
      {hasSearched && (
        <>
          {/* Header Summary Banner */}
          <div
            className="glass-card"
            style={{
              padding: '1.25rem 1.5rem',
              marginBottom: '1.75rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              borderLeft: '4px solid var(--accent-cyan)'
            }}
          >
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: '700', letterSpacing: '0.05em' }}>SEARCH RESULTS</div>
              <h2 style={{ fontSize: '1.5rem', margin: '0.25rem 0' }}>
                {getStationLabel(fromStation)} → {getStationLabel(toStation)}
              </h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                <span>Date: <strong style={{ color: 'var(--text-main)' }}>{journeyDate}</strong></span>
                <span>Quota: <strong style={{ color: 'var(--text-main)' }}>{quota}</strong></span>
                <span>Trains Available: <strong style={{ color: 'var(--accent-cyan)' }}>{filteredTrains.length}</strong></span>
              </div>
            </div>
          </div>

          {/* Main Layout Grid: Filter Sidebar + Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '270px 1fr', gap: '2rem' }}>
            
            {/* Filter Sidebar */}
            <aside className="glass-card" style={{ padding: '1.5rem', height: 'fit-content' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                <Filter size={18} color="var(--accent-cyan)" /> Filter Results
              </div>

              {/* Search by Train Name or Number */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block', fontSize: '0.8rem' }}>Train Name / Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Vande Bharat or 20643"
                  value={searchKeyword}
                  onChange={e => setSearchKeyword(e.target.value)}
                  style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
                />
              </div>

              {/* Sort By */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block', fontSize: '0.8rem' }}>Sort By</label>
                <select className="form-select" value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ fontSize: '0.85rem' }}>
                  <option value="earliest">Earliest Departure</option>
                  <option value="cheapest">Cheapest Fare</option>
                  <option value="fastest">Fastest Duration</option>
                </select>
              </div>

              {/* Departure Time Filter */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block', fontSize: '0.8rem' }}>Departure Time</label>
                <select className="form-select" value={selectedDepartureSlot} onChange={e => setSelectedDepartureSlot(e.target.value)} style={{ fontSize: '0.85rem' }}>
                  <option value="ALL">Any Time</option>
                  <option value="EARLY_MORNING">Early Morning (00:00 - 06:00)</option>
                  <option value="MORNING">Morning (06:00 - 12:00)</option>
                  <option value="AFTERNOON">Afternoon (12:00 - 18:00)</option>
                  <option value="NIGHT">Night (18:00 - 24:00)</option>
                </select>
              </div>

              {/* Arrival Time Filter */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block', fontSize: '0.8rem' }}>Arrival Time</label>
                <select className="form-select" value={selectedArrivalSlot} onChange={e => setSelectedArrivalSlot(e.target.value)} style={{ fontSize: '0.85rem' }}>
                  <option value="ALL">Any Time</option>
                  <option value="EARLY_MORNING">Early Morning (00:00 - 06:00)</option>
                  <option value="MORNING">Morning (06:00 - 12:00)</option>
                  <option value="AFTERNOON">Afternoon (12:00 - 18:00)</option>
                  <option value="NIGHT">Night (18:00 - 24:00)</option>
                </select>
              </div>

              {/* Train Type Filter */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block', fontSize: '0.8rem' }}>Train Type</label>
                <select className="form-select" value={selectedTrainTypeFilter} onChange={e => setSelectedTrainTypeFilter(e.target.value)} style={{ fontSize: '0.85rem' }}>
                  <option value="ALL">All Types</option>
                  <option value="Vande Bharat">Vande Bharat</option>
                  <option value="Tejas">Tejas Express</option>
                  <option value="Shatabdi">Shatabdi Express</option>
                  <option value="Rajdhani">Rajdhani Express</option>
                  <option value="AC Superfast">AC Superfast</option>
                  <option value="Superfast">Superfast</option>
                  <option value="Intercity">Intercity Express</option>
                  <option value="Express">Express</option>
                </select>
              </div>

              {/* Class Filter */}
              <div>
                <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block', fontSize: '0.8rem' }}>Travel Class</label>
                <select className="form-select" value={selectedClassFilter} onChange={e => setSelectedClassFilter(e.target.value)} style={{ fontSize: '0.85rem' }}>
                  <option value="ALL">All Classes</option>
                  <option value="1A">First AC (1A)</option>
                  <option value="2A">AC 2 Tier (2A)</option>
                  <option value="3A">AC 3 Tier (3A)</option>
                  <option value="3E">AC Economy (3E)</option>
                  <option value="SL">Sleeper (SL)</option>
                  <option value="CC">Chair Car (CC)</option>
                  <option value="EC">Executive Chair Car (EC)</option>
                  <option value="2S">Second Sitting (2S)</option>
                </select>
              </div>
            </aside>

            {/* Train Cards Column */}
            <div>
              {loading ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid rgba(56, 189, 248, 0.2)', borderTopColor: '#38bdf8', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
                  <div>Searching trains & checking availability for {fromStation} → {toStation}...</div>
                </div>
              ) : filteredTrains.length === 0 ? (
                <div className="glass-card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--bg-secondary, rgba(255, 255, 255, 0.04))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.25rem auto'
                  }}>
                    <Train size={32} color="var(--text-dim)" />
                  </div>
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>No direct trains found for this route.</h3>
                  <p style={{ color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto 1.5rem auto', lineHeight: '1.6', fontSize: '0.9rem' }}>
                    No train services operate directly between <strong>{getStationLabel(fromStation)}</strong> and <strong>{getStationLabel(toStation)}</strong> in this direction.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        handleSwap();
                        setTimeout(() => handleFormSubmit(), 50);
                      }}
                    >
                      <ArrowRightLeft size={14} /> Try Reverse Direction ({toStation} → {fromStation})
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setFromStation('MAS');
                        setToStation('CBE');
                        setTimeout(() => handleFormSubmit(), 50);
                      }}
                    >
                      View Popular MAS → CBE Route
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {filteredTrains.map((t) => (
                    <div key={t.id} className="glass-card" style={{ padding: '1.75rem' }}>
                      
                      {/* Train Header Info */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                            <span className="badge badge-info">{t.train_number}</span>
                            <h3 style={{ fontSize: '1.25rem' }}>{t.train_name}</h3>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              Type: <strong style={{ color: 'var(--text-main)' }}>{t.train_type}</strong>
                            </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Days:</span>
                              {renderRunningDays(t.running_days, t.selected_day)}
                            </div>
                            {t.runs_on_selected_date ? (
                              <span className="badge badge-success" style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}>
                                ✓ Runs on {t.selected_day || 'Selected Date'}
                              </span>
                            ) : (
                              <span className="badge badge-warning" style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.4)' }}>
                                ⚠️ Does not run on {t.selected_day} (Operates: {t.running_days})
                              </span>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'rgba(251, 191, 36, 0.15)', padding: '0.3rem 0.6rem', borderRadius: '6px', color: '#fbbf24', fontSize: '0.85rem', fontWeight: '700' }}>
                            <Star size={14} fill="#fbbf24" /> {t.rating}
                          </div>
                          <button className="btn btn-secondary btn-sm" onClick={() => openRouteModal(t.id)}>
                            <Info size={14} /> View Route
                          </button>
                        </div>
                      </div>

                      {/* Schedule Details Row */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--bg-secondary, rgba(15, 23, 42, 0.6))',
                        padding: '1rem 1.5rem',
                        borderRadius: 'var(--radius-sm)',
                        marginBottom: '1.5rem',
                        border: '1px solid var(--border-color)'
                      }}>
                        <div>
                          <div style={{ fontSize: '1.4rem', fontWeight: '800' }}>{t.departure_time}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.from_station_name} ({t.from_code})</div>
                        </div>

                        <div style={{ textAlign: 'center', flex: 1, padding: '0 2rem' }}>
                          <div style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: '600', marginBottom: '0.25rem' }}>{t.duration}</div>
                          <div style={{ height: '2px', background: 'var(--border-color)', position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '-5px', left: '50%', transform: 'translateX(-50%)', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)' }} />
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                            {t.journey_distance_km ? `${t.journey_distance_km} km` : ''}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.4rem', fontWeight: '800' }}>{t.arrival_time}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.to_station_name} ({t.to_code})</div>
                        </div>
                      </div>

                      {/* Classes & Seat Fares Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
                        {(t.available_classes || []).map((c) => (
                          <div key={c.class_code} style={{
                            background: 'var(--bg-card, rgba(255, 255, 255, 0.04))',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '0.9rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}>
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                                <span style={{ fontWeight: '800', fontSize: '0.95rem' }}>{c.class_code}</span>
                                <span style={{ fontWeight: '800', color: 'var(--accent-cyan)', fontSize: '1rem' }}>₹{c.fare}</span>
                              </div>
                              <div style={{ fontSize: '0.75rem', fontWeight: '600', marginBottom: '0.75rem' }} className={`badge ${c.status === 'AVAILABLE' ? 'badge-success' : 'badge-warning'}`}>
                                {c.status_badge}
                              </div>
                            </div>

                            <button
                              onClick={() => handleBookNow(t, c)}
                              className="btn btn-primary btn-sm"
                              style={{ width: '100%' }}
                            >
                              Book Now
                            </button>
                          </div>
                        ))}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </>
      )}

      {/* 5. TRAIN ROUTE TIMETABLE MODAL (Shown only on clicking View Route) */}
      {selectedTrainDetails && (
        <div className="modal-overlay" onClick={() => setSelectedTrainDetails(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '650px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.2rem' }}>{selectedTrainDetails.train_name} ({selectedTrainDetails.train_number})</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Complete Station Timetable & Route Timeline</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedTrainDetails(null)}>Close</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(selectedTrainDetails.route || []).map((st, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.6rem 0', borderBottom: '1px dashed var(--border-color)' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-cyan)' }}>
                    {st.station_order}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '700' }}>{st.station_name} ({st.station_code})</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Platform: {st.platform || '1'} | Distance: {st.distance_km} km | Day {st.day_number || 1}</div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.85rem', fontWeight: '600' }}>
                    <div>Dep: {st.departure_time}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Arr: {st.arrival_time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}