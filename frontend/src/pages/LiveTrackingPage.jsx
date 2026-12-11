import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { MapPin, Navigation, Clock, Activity, CheckCircle2, Train, RefreshCw, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function LiveTrackingPage({ toast }) {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const trainIdFromUrl = searchParams.get('train_id') || '1';

  const [selectedTrainId, setSelectedTrainId] = useState(trainIdFromUrl);
  const [trainList, setTrainList] = useState([]);
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [lastUpdated, setLastUpdated] = useState('');

  const isFetchingRef = useRef(false);

  // Fetch all trains for selector
  useEffect(() => {
    api.get('/trains')
      .then(res => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setTrainList(res.data);
        }
      })
      .catch(() => {
        // Fallback to basic search if needed
        api.get('/trains/search?from=MAS&to=CBE').then(r => setTrainList(r.data)).catch(() => {});
      });
  }, []);

  // Primary data fetcher function
  const fetchTracking = useCallback(async (trainId, isSilent = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (!isSilent) setLoading(true);
    else setIsRefreshing(true);

    try {
      const res = await api.get(`/trains/${trainId}/location`);
      setTrackingData(res.data);
      const now = new Date();
      setLastUpdated(now.toLocaleTimeString());
      setCountdown(60);

      if (!isSilent) setLoading(false);
      else setIsRefreshing(false);
    } catch (err) {
      if (!isSilent) setLoading(false);
      else setIsRefreshing(false);
      if (!isSilent) {
        toast('Failed to load train live tracking location', 'error');
      }
    } finally {
      isFetchingRef.current = false;
    }
  }, [toast]);

  // Initial and on train change fetch
  useEffect(() => {
    fetchTracking(selectedTrainId, false);
  }, [selectedTrainId, fetchTracking]);

  // Automatic 60-Second Refresh Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          fetchTracking(selectedTrainId, true);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedTrainId, fetchTracking]);

  const handleManualRefresh = () => {
    fetchTracking(selectedTrainId, true);
  };

  const currentProgress = (trackingData && trackingData.tracking && trackingData.tracking.progress_pct !== undefined)
    ? Math.min(100, Math.max(0, trackingData.tracking.progress_pct))
    : 35;

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      {/* Header & Controls Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.25rem',
        marginBottom: '2rem',
        borderBottom: '1px solid var(--border-color, #343B46)',
        paddingBottom: '1.5rem'
      }}>
        <div>
          <div className="badge badge-silver" style={{ marginBottom: '0.5rem' }}>
            <Activity size={14} color="var(--accent-cyan)" /> LIVE TRAIN TRACKING
          </div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.25rem', color: 'var(--text-main)' }}>
            {t('track_title', 'Live Train Map Tracking')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {t('track_subtitle', 'Real-time train movement, speed, delay metrics, and station route timeline.')}
          </p>
        </div>

        {/* Train Selector & Refresh Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          
          <div style={{ minWidth: '280px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
              SELECT TRAIN SERVICE
            </label>
            <select
              className="form-select"
              value={selectedTrainId}
              onChange={e => setSelectedTrainId(e.target.value)}
              style={{
                background: 'var(--input-bg)',
                borderColor: 'var(--input-border)',
                color: 'var(--input-text)',
                fontWeight: '600',
                fontSize: '0.88rem'
              }}
            >
              {trainList.length > 0 ? (
                trainList.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.train_number} – {t.train_name}
                  </option>
                ))
              ) : (
                <>
                  <option value="1">12952 – Mumbai Rajdhani Express</option>
                  <option value="2">12002 – Bhopal Shatabdi Express</option>
                  <option value="3">22436 – Vande Bharat Express (BSB)</option>
                  <option value="4">12626 – Kerala Superfast Express</option>
                  <option value="5">12260 – Duronto Express (HWH)</option>
                </>
              )}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
              {lastUpdated ? `${t('track_updated', 'Last updated')}: ${lastUpdated}` : 'Connecting...'}
            </span>
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="btn btn-secondary btn-sm"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                borderColor: 'var(--border-color)'
              }}
              title="Manual instant refresh"
            >
              <RefreshCw size={14} className={isRefreshing ? 'spin' : ''} style={{ animation: isRefreshing ? 'spin 1s linear infinite' : 'none' }} />
              {isRefreshing ? 'Refreshing...' : t('track_refresh_now', 'Refresh Now')}
            </button>
          </div>

        </div>
      </div>

      {/* 60s Countdown Status Bar */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '0.6rem 1.25rem',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        fontSize: '0.85rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#22C55E',
            boxShadow: '0 0 8px #22C55E'
          }} />
          <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>
            {trackingData ? `${trackingData.train_name} (${trackingData.train_number})` : 'Live Satellite Feed'}
          </span>
          <span style={{ color: 'var(--text-muted)' }}>• On-route simulation active</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>
            {t('track_next_refresh', 'Next refresh in')}: <strong style={{ color: 'var(--text-main)', fontVariantNumeric: 'tabular-nums' }}>{countdown}s</strong>
          </span>
          <div style={{ width: '80px', height: '4px', background: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: `${(countdown / 60) * 100}%`, height: '100%', background: 'var(--accent-cyan)', transition: 'width 1s linear' }} />
          </div>
        </div>
      </div>

      {/* Simulation Transparency Alert */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '0.75rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '0.82rem',
        color: 'var(--text-main)'
      }}>
        <AlertCircle size={16} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
        <div>
          <strong style={{ color: 'var(--accent-cyan)' }}>Simulated Live Tracking:</strong> Real-time coordinates, speed, and delay metrics are computed via simulated operational timetable transit algorithms. This is clearly distinguished from verified live GPS feeds.
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
          <RefreshCw size={36} className="spin" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem auto', color: 'var(--text-main)' }} />
          <div style={{ fontSize: '1.1rem', fontWeight: '600' }}>Loading live train GPS coordinates and route timeline...</div>
        </div>
      ) : trackingData ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>
          
          {/* Map & Live Metrics Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Live Stats Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
                  {t('track_current_speed', 'CURRENT SPEED')}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-main)', marginTop: '0.2rem' }}>
                  {trackingData.tracking ? trackingData.tracking.speed_kmh : 85} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>km/h</span>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
                  {t('track_running_status', 'RUNNING STATUS')}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#22C55E', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={18} /> On Time ({trackingData.tracking ? trackingData.tracking.delay_minutes : 0}m delay)
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
                  {t('track_current_location', 'CURRENT LOCATION')}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-main)', marginTop: '0.35rem' }}>
                  En route to {trackingData.tracking ? trackingData.tracking.next_station_code : 'Destination'}
                </div>
              </div>
            </div>

            {/* Visual Simulated Route Map Frame with Moving Train Marker */}
            <div className="glass-card" style={{
              padding: '2rem',
              position: 'relative',
              overflow: 'hidden',
              minHeight: '380px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              background: isDark
                ? 'radial-gradient(circle at 50% 50%, #151922 0%, #090B10 100%)'
                : 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #F1F5F9 100%)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-md)'
            }}>
              
              <div style={{ position: 'absolute', top: '1.25rem', left: '1.25rem', zIndex: 10 }}>
                <span className="badge badge-silver" style={{ background: 'rgba(34, 211, 238, 0.15)', color: '#0284C7', borderColor: 'rgba(34, 211, 238, 0.4)', fontWeight: '700' }}>
                  <Activity size={13} /> SIMULATED LIVE TRACKING
                </span>
              </div>

              <div style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', zIndex: 10, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Journey Progress: <strong style={{ color: 'var(--text-main)' }}>{currentProgress}%</strong>
              </div>

              {/* Real Railway Route Polyline Track */}
              <div style={{ width: '90%', height: '6px', background: isDark ? '#343B46' : '#CBD5E1', position: 'relative', margin: '80px 0 60px 0', borderRadius: '3px' }}>
                {/* Completed Journey Segment */}
                <div style={{ width: `${currentProgress}%`, height: '100%', background: 'linear-gradient(90deg, #22C55E 0%, #22D3EE 100%)', borderRadius: '3px', transition: 'width 1s ease' }} />
                
                {/* MOVING TRAIN MARKER */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${currentProgress}%`,
                    top: '-26px',
                    transform: 'translateX(-50%)',
                    zIndex: 20,
                    transition: 'left 1s ease'
                  }}
                >
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: isDark
                      ? 'linear-gradient(135deg, #FFFFFF 0%, #C7CDD6 100%)'
                      : 'linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 100%)',
                    border: '3px solid #0284C7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px rgba(2, 132, 199, 0.5)',
                    animation: 'pulseGlow 2s infinite ease-in-out'
                  }}>
                    <Train size={22} color="#0F172A" />
                  </div>
                  <div style={{
                    fontSize: '0.68rem',
                    fontWeight: '800',
                    background: isDark ? '#101318' : '#0F172A',
                    color: '#38BDF8',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    border: '1px solid #38BDF8',
                    textAlign: 'center',
                    marginTop: '4px',
                    whiteSpace: 'nowrap'
                  }}>
                    TRAIN {trackingData.train_number}
                  </div>
                </div>

                {/* Station Markers Along Route */}
                {trackingData.route && trackingData.route.map((st, idx) => {
                  const posPercent = (idx / Math.max(1, trackingData.route.length - 1)) * 100;
                  const isCompleted = posPercent <= currentProgress;
                  const isCurrent = Math.abs(posPercent - currentProgress) < 15;

                  return (
                    <div key={idx} style={{
                      position: 'absolute',
                      left: `${posPercent}%`,
                      top: '-10px',
                      transform: 'translateX(-50%)',
                      textAlign: 'center',
                      zIndex: 5
                    }}>
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: isCompleted ? '#22C55E' : (isDark ? '#222832' : '#E2E8F0'),
                        border: isCompleted ? '2px solid #FFFFFF' : (isDark ? '2px solid #343B46' : '2px solid #CBD5E1'),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto',
                        boxShadow: isCompleted ? '0 0 10px rgba(34, 197, 94, 0.5)' : 'none'
                      }}>
                        <MapPin size={12} color={isCompleted ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B')} />
                      </div>

                      <div style={{ fontSize: '0.78rem', fontWeight: '700', marginTop: '0.6rem', whiteSpace: 'nowrap', color: isCompleted ? 'var(--text-main)' : 'var(--text-muted)' }}>
                        {st.station_code}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {st.arrival_time}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ position: 'absolute', bottom: '1.25rem', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                Active Route Telemetry • Lat: {trackingData.tracking ? trackingData.tracking.current_lat : '28.64'}°, Lng: {trackingData.tracking ? trackingData.tracking.current_lng : '77.21'}° • Speed: {trackingData.tracking ? trackingData.tracking.speed_kmh : 85} km/h
              </div>
            </div>

          </div>

          {/* Interactive Route Timeline Column */}
          <div className="glass-card" style={{ padding: '1.75rem', height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', color: 'var(--text-main)' }}>
              Station Route Timeline
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxHeight: '480px', overflowY: 'auto', paddingRight: '4px' }}>
              {trackingData.route && trackingData.route.map((st, idx) => {
                const totalStops = trackingData.route.length;
                const stopPercent = (idx / Math.max(1, totalStops - 1)) * 100;
                const isCompleted = stopPercent < currentProgress;
                const isCurrent = Math.abs(stopPercent - currentProgress) < 15;

                return (
                  <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: isCompleted ? '#22C55E' : isCurrent ? '#0284C7' : (isDark ? '#222832' : '#E2E8F0'),
                        border: isCurrent ? '2px solid #FFFFFF' : (isDark ? '2px solid #343B46' : '2px solid #CBD5E1'),
                        boxShadow: isCurrent ? '0 0 10px rgba(2, 132, 199, 0.6)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {isCurrent && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FFFFFF' }} />}
                      </div>
                      {idx < trackingData.route.length - 1 && (
                        <div style={{ width: '2px', height: '42px', background: isCompleted ? '#22C55E' : (isDark ? '#343B46' : '#CBD5E1'), marginTop: '2px' }} />
                      )}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: '700', fontSize: '0.92rem', color: isCompleted || isCurrent ? 'var(--text-main)' : 'var(--text-muted)' }}>
                          {st.station_name}
                        </div>
                        <span
                          className={`badge ${isCompleted ? 'badge-success' : isCurrent ? 'badge-info' : 'badge-silver'}`}
                          style={{ fontSize: '0.68rem', padding: '0.2rem 0.5rem' }}
                        >
                          {isCompleted ? 'COMPLETED' : isCurrent ? 'CURRENT' : 'UPCOMING'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Arr: {st.arrival_time} | Dep: {st.departure_time} • {st.distance_km} km
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>
      ) : null}

    </div>
  );
}
