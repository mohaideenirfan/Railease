import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Train, MapPin, Users, Ticket, Wallet, FileText, Settings, ShieldAlert, Plus, Trash2, Edit, CheckCircle2, XCircle, MessageSquare, Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../utils/api';

export default function AdminDashboardPage({ user, toast }) {
  const [activeTab, setActiveTab] = useState('DASHBOARD'); // DASHBOARD, TRAINS, STATIONS, USERS, BOOKINGS, REFUNDS, GST, ENQUIRIES
  const [stats, setStats] = useState(null);
  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [refundsList, setRefundsList] = useState([]);
  const [enquiriesList, setEnquiriesList] = useState([]);
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('ALL');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [selectedEnquiryModal, setSelectedEnquiryModal] = useState(null);
  const [enquiryStatusUpdate, setEnquiryStatusUpdate] = useState('Resolved');
  const [enquiryAdminNote, setEnquiryAdminNote] = useState('');
  const [gstConfig, setGstConfig] = useState({ gst_percentage: 5.0, service_category: 'Passenger Transport Rail' });
  const [newGstRate, setNewGstRate] = useState(5.0);

  // New Train Form State
  const [showAddTrainModal, setShowAddTrainModal] = useState(false);
  const [newTrain, setNewTrain] = useState({
    train_number: '',
    train_name: '',
    train_type: 'Superfast',
    source_code: 'NDLS',
    dest_code: 'MMCT',
    departure_time: '12:00',
    arrival_time: '20:00',
    duration: '8h 00m',
    running_days: 'Mon,Wed,Fri',
    classes: '3A,SL,CC',
    intermediate_stops: ''
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    api.get('/admin/dashboard').then(res => setStats(res.data)).catch(() => {});
    api.get('/admin/trains').then(res => setTrains(res.data)).catch(() => {});
    api.get('/stations').then(res => setStations(res.data)).catch(() => {});
    api.get('/admin/users').then(res => setUsersList(res.data)).catch(() => {});
    api.get('/admin/bookings').then(res => setBookingsList(res.data)).catch(() => {});
    api.get('/admin/refunds').then(res => setRefundsList(res.data)).catch(() => {});
    api.get('/admin/gst').then(res => {
      if (res.data.config) {
        setGstConfig(res.data.config);
        setNewGstRate(res.data.config.gst_percentage);
      }
    }).catch(() => {});
    loadEnquiries();
  };

  const loadEnquiries = (status = enquiryStatusFilter, search = enquirySearch) => {
    const params = {};
    if (status && status !== 'ALL') params.status = status;
    if (search && search.trim()) params.search = search.trim();
    api.get('/admin/enquiries', { params })
      .then(res => setEnquiriesList(res.data))
      .catch(() => {});
  };

  const handleUpdateEnquiry = (e) => {
    e.preventDefault();
    if (!selectedEnquiryModal) return;
    api.put(`/admin/enquiries/${selectedEnquiryModal.id}/status`, {
      status: enquiryStatusUpdate,
      admin_response: enquiryAdminNote
    })
      .then(res => {
        toast(res.data.message || 'Enquiry updated successfully', 'success');
        setSelectedEnquiryModal(null);
        loadEnquiries(enquiryStatusFilter, enquirySearch);
      })
      .catch(err => {
        const msg = err.response?.data?.error || 'Failed to update enquiry';
        toast(msg, 'error');
      });
  };

  const openEnquiryModal = (enq) => {
    setSelectedEnquiryModal(enq);
    setEnquiryStatusUpdate(enq.status || 'Open');
    setEnquiryAdminNote(enq.admin_response || '');
  };

  const handleAddTrainSubmit = (e) => {
    e.preventDefault();
    api.post('/admin/trains', newTrain)
      .then(res => {
        toast('Train added successfully!', 'success');
        setShowAddTrainModal(false);
        loadDashboardData();
      })
      .catch(err => {
        const msg = err.response && err.response.data && err.response.data.error ? err.response.data.error : 'Failed to add train';
        toast(msg, 'error');
      });
  };

  const handleDeleteTrain = (id) => {
    if (!window.confirm('Are you sure you want to delete this train?')) return;
    api.delete(`/admin/trains/${id}`)
      .then(() => {
        toast('Train deleted successfully', 'info');
        loadDashboardData();
      })
      .catch(() => toast('Failed to delete train', 'error'));
  };

  const handleToggleUser = (id) => {
    api.put(`/admin/users/${id}/toggle`)
      .then(res => {
        toast(res.data.message, 'success');
        loadDashboardData();
      })
      .catch(() => toast('Failed to toggle user status', 'error'));
  };

  const handleUpdateGst = (e) => {
    e.preventDefault();
    api.put('/admin/gst', { gst_percentage: parseFloat(newGstRate) })
      .then(res => {
        toast(`GST Rate updated to ${newGstRate}%`, 'success');
        loadDashboardData();
      })
      .catch(() => toast('Failed to update GST config', 'error'));
  };

  const COLORS = ['#38bdf8', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      {/* Admin Title Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert size={28} color="var(--accent-cyan)" />
          <div>
            <h1 style={{ fontSize: '1.8rem' }}>RailEase Administration Portal</h1>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Role-Based Control & Analytics Center</div>
          </div>
        </div>

        <span className="badge badge-success" style={{ fontSize: '0.8rem' }}>ADMIN AUTHENTICATED</span>
      </div>

      {/* Admin Main Layout: Sidebar + Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem' }}>
        
        {/* Navigation Sidebar */}
        <aside className="glass-card" style={{ padding: '1rem', height: 'fit-content' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <button
              onClick={() => setActiveTab('DASHBOARD')}
              className={`btn btn-sm ${activeTab === 'DASHBOARD' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <LayoutDashboard size={16} /> Overview Analytics
            </button>

            <button
              onClick={() => setActiveTab('TRAINS')}
              className={`btn btn-sm ${activeTab === 'TRAINS' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <Train size={16} /> Manage Trains
            </button>

            <button
              onClick={() => setActiveTab('STATIONS')}
              className={`btn btn-sm ${activeTab === 'STATIONS' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <MapPin size={16} /> Manage Stations
            </button>

            <button
              onClick={() => setActiveTab('USERS')}
              className={`btn btn-sm ${activeTab === 'USERS' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <Users size={16} /> Manage Users
            </button>

            <button
              onClick={() => setActiveTab('BOOKINGS')}
              className={`btn btn-sm ${activeTab === 'BOOKINGS' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <Ticket size={16} /> Manage Bookings
            </button>

            <button
              onClick={() => setActiveTab('REFUNDS')}
              className={`btn btn-sm ${activeTab === 'REFUNDS' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <Wallet size={16} /> Manage Refunds
            </button>

            <button
              onClick={() => setActiveTab('GST')}
              className={`btn btn-sm ${activeTab === 'GST' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <Settings size={16} /> Manage GST Config
            </button>

            <button
              onClick={() => setActiveTab('ENQUIRIES')}
              className={`btn btn-sm ${activeTab === 'ENQUIRIES' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start' }}
            >
              <MessageSquare size={16} /> Support Enquiries
            </button>
          </div>
        </aside>

        {/* Content Pane */}
        <div>
          
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {activeTab === 'DASHBOARD' && stats && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* KPI Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem' }}>
                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL BOOKINGS</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--accent-cyan)' }}>{stats.total_bookings}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Today: +{stats.today_bookings}</div>
                </div>

                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL REVENUE</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#34d399' }}>₹{stats.total_revenue}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>GST: ₹{stats.total_gst_collected}</div>
                </div>

                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL REFUNDS</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#fbbf24' }}>₹{stats.total_refunds}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cancel Rate: {stats.cancellation_rate}%</div>
                </div>

                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ACTIVE USERS</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-main)' }}>{stats.active_users}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>RBAC Enforced</div>
                </div>
              </div>

              {/* Analytics Charts Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                
                {/* Bar Chart: Daily Revenue */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Daily Booking Revenue (INR)</h3>
                  <div style={{ width: '100%', height: '240px' }}>
                    <ResponsiveContainer>
                      <BarChart data={stats.daily_bookings}>
                        <XAxis dataKey="day" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155' }} />
                        <Bar dataKey="revenue" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Popular Routes */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Most Booked Railway Corridors</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {stats.popular_routes.map((r, idx) => (
                      <div key={idx}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                          <span>{r.route}</span>
                          <strong style={{ color: 'var(--accent-cyan)' }}>{r.count} Bookings ({r.percentage}%)</strong>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${r.percentage}%`, height: '100%', background: 'linear-gradient(90deg, #2563eb, #38bdf8)' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: MANAGE TRAINS */}
          {activeTab === 'TRAINS' && (
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.2rem' }}>Train Inventory ({trains.length} Trains)</h3>
                <button className="btn btn-primary btn-sm" onClick={() => setShowAddTrainModal(true)}>
                  <Plus size={16} /> Add New Train
                </button>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '0.6rem' }}>Train #</th>
                    <th style={{ padding: '0.6rem' }}>Name</th>
                    <th style={{ padding: '0.6rem' }}>Type</th>
                    <th style={{ padding: '0.6rem' }}>Source → Dest</th>
                    <th style={{ padding: '0.6rem' }}>Times</th>
                    <th style={{ padding: '0.6rem' }}>Classes</th>
                    <th style={{ padding: '0.6rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trains.map(t => (
                    <tr key={t.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '0.6rem', fontWeight: '800', color: 'var(--accent-cyan)' }}>{t.train_number}</td>
                      <td style={{ padding: '0.6rem', fontWeight: '700' }}>{t.train_name}</td>
                      <td style={{ padding: '0.6rem' }}><span className="badge badge-info">{t.train_type}</span></td>
                      <td style={{ padding: '0.6rem' }}>{t.source_code} → {t.dest_code}</td>
                      <td style={{ padding: '0.6rem' }}>{t.departure_time} - {t.arrival_time}</td>
                      <td style={{ padding: '0.6rem' }}>{t.classes}</td>
                      <td style={{ padding: '0.6rem', textAlign: 'right' }}>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTrain(t.id)}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: MANAGE STATIONS */}
          {activeTab === 'STATIONS' && (
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                Station Directory ({stations.length} Stations)
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                {stations.map(s => (
                  <div key={s.code} style={{ padding: '1rem', background: 'rgba(15, 23, 42, 0.6)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '800', color: 'var(--accent-cyan)' }}>{s.code}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Platforms: {s.platform_count}</span>
                    </div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem', marginTop: '0.25rem' }}>{s.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.city}, {s.state}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: MANAGE USERS */}
          {activeTab === 'USERS' && (
            <div className="glass-card" style={{ padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                Registered Users & Accounts ({usersList.length})
              </h3>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '0.6rem' }}>ID</th>
                    <th style={{ padding: '0.6rem' }}>Name</th>
                    <th style={{ padding: '0.6rem' }}>Username / Email</th>
                    <th style={{ padding: '0.6rem' }}>Mobile</th>
                    <th style={{ padding: '0.6rem' }}>Role</th>
                    <th style={{ padding: '0.6rem' }}>Status</th>
                    <th style={{ padding: '0.6rem', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '0.6rem' }}>#{u.id}</td>
                      <td style={{ padding: '0.6rem', fontWeight: '700' }}>{u.full_name}</td>
                      <td style={{ padding: '0.6rem' }}>{u.username} ({u.email})</td>
                      <td style={{ padding: '0.6rem' }}>{u.mobile}</td>
                      <td style={{ padding: '0.6rem' }}><span className="badge badge-info">{u.role}</span></td>
                      <td style={{ padding: '0.6rem' }}>
                        <span className={u.status === 'ACTIVE' ? 'badge badge-success' : 'badge badge-danger'}>
                          {u.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.6rem', textAlign: 'right' }}>
                        {u.role !== 'ADMIN' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleToggleUser(u.id)}>
                            {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: MANAGE GST CONFIG */}
          {activeTab === 'GST' && (
            <div className="glass-card" style={{ padding: '1.75rem', maxWidth: '600px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                GST Tax Configuration
              </h3>

              <form onSubmit={handleUpdateGst} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Configured GST Percentage (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={newGstRate}
                    onChange={e => setNewGstRate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Service Category</label>
                  <input type="text" className="form-input" value="Passenger Transport Rail Service" disabled />
                </div>

                <button type="submit" className="btn btn-primary">
                  Save GST Rate Configuration
                </button>
              </form>
            </div>
          )}

          {/* TAB 8: SUPPORT ENQUIRIES */}
          {activeTab === 'ENQUIRIES' && (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>Customer Support Enquiries</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Total Enquiries: {enquiriesList.length}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.35rem 0.75rem' }}>
                    <Search size={15} color="var(--text-muted)" style={{ marginRight: '0.5rem' }} />
                    <input
                      type="text"
                      placeholder="Search Ref, Email, PNR..."
                      value={enquirySearch}
                      onChange={e => {
                        setEnquirySearch(e.target.value);
                        loadEnquiries(enquiryStatusFilter, e.target.value);
                      }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', fontSize: '0.85rem', outline: 'none', width: '180px' }}
                    />
                  </div>

                  <select
                    className="form-input"
                    value={enquiryStatusFilter}
                    onChange={e => {
                      setEnquiryStatusFilter(e.target.value);
                      loadEnquiries(e.target.value, enquirySearch);
                    }}
                    style={{ width: 'auto', padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '0.75rem' }}>Ref ID</th>
                      <th style={{ padding: '0.75rem' }}>Date & Time</th>
                      <th style={{ padding: '0.75rem' }}>User / Email</th>
                      <th style={{ padding: '0.75rem' }}>Category</th>
                      <th style={{ padding: '0.75rem' }}>PNR</th>
                      <th style={{ padding: '0.75rem' }}>Subject</th>
                      <th style={{ padding: '0.75rem' }}>Status</th>
                      <th style={{ padding: '0.75rem', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiriesList.length === 0 ? (
                      <tr>
                        <td colSpan="8" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No enquiries found matching criteria.
                        </td>
                      </tr>
                    ) : (
                      enquiriesList.map(enq => (
                        <tr key={enq.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '0.75rem', fontWeight: '700', color: 'var(--accent-cyan)' }}>
                            {enq.reference_id}
                          </td>
                          <td style={{ padding: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                            {new Date(enq.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <div style={{ fontWeight: '600' }}>{enq.email}</div>
                            {enq.user_full_name && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>User: {enq.user_full_name}</div>
                            )}
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <span className="badge badge-secondary" style={{ fontSize: '0.75rem' }}>{enq.category}</span>
                          </td>
                          <td style={{ padding: '0.75rem', fontFamily: 'monospace' }}>
                            {enq.pnr || '-'}
                          </td>
                          <td style={{ padding: '0.75rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {enq.subject}
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <span className={`badge ${
                              enq.status === 'Resolved' ? 'badge-success' :
                              enq.status === 'In Progress' ? 'badge-info' : 'badge-warning'
                            }`} style={{ fontSize: '0.75rem' }}>
                              {enq.status}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEnquiryModal(enq)}
                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                            >
                              Review & Update
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Add Train Modal */}
      {showAddTrainModal && (
        <div className="modal-overlay" onClick={() => setShowAddTrainModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>Add New Train Inventory</h3>
            
            <form onSubmit={handleAddTrainSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Train Number *</label>
                  <input type="text" className="form-input" placeholder="12952" value={newTrain.train_number} onChange={e => setNewTrain({...newTrain, train_number: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Train Name *</label>
                  <input type="text" className="form-input" placeholder="Tejas Express" value={newTrain.train_name} onChange={e => setNewTrain({...newTrain, train_name: e.target.value})} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Source Code *</label>
                  <input type="text" className="form-input" placeholder="NDLS" value={newTrain.source_code} onChange={e => setNewTrain({...newTrain, source_code: e.target.value.toUpperCase()})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Destination Code *</label>
                  <input type="text" className="form-input" placeholder="MMCT" value={newTrain.dest_code} onChange={e => setNewTrain({...newTrain, dest_code: e.target.value.toUpperCase()})} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Intermediate Route Stops (optional, comma-separated e.g. VM, CGL, TBM)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. VM, CGL, TBM (Leave blank if direct)"
                  value={newTrain.intermediate_stops || ''}
                  onChange={e => setNewTrain({...newTrain, intermediate_stops: e.target.value.toUpperCase()})}
                />
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Route stops are automatically registered and will be instantly searchable in the booking engine.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAddTrainModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Add Train</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View & Update Enquiry Modal */}
      {selectedEnquiryModal && (
        <div className="modal-overlay" onClick={() => setSelectedEnquiryModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.2rem' }}>Support Enquiry — {selectedEnquiryModal.reference_id}</h3>
              <span className={`badge ${
                selectedEnquiryModal.status === 'Resolved' ? 'badge-success' :
                selectedEnquiryModal.status === 'In Progress' ? 'badge-info' : 'badge-warning'
              }`}>
                {selectedEnquiryModal.status}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem', fontSize: '0.85rem' }}>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>From:</div>
                <div style={{ fontWeight: '600' }}>{selectedEnquiryModal.email}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>Category:</div>
                <div style={{ fontWeight: '600' }}>{selectedEnquiryModal.category}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>PNR:</div>
                <div style={{ fontWeight: '600' }}>{selectedEnquiryModal.pnr || 'N/A'}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)' }}>Submitted:</div>
                <div>{new Date(selectedEnquiryModal.created_at).toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Subject:</div>
              <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{selectedEnquiryModal.subject}</div>
            </div>

            <div style={{ marginBottom: '1.5rem', background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Message:</div>
              <div style={{ fontSize: '0.9rem', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                {selectedEnquiryModal.message}
              </div>
            </div>

            <form onSubmit={handleUpdateEnquiry} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Update Status</label>
                <select
                  className="form-input"
                  value={enquiryStatusUpdate}
                  onChange={e => setEnquiryStatusUpdate(e.target.value)}
                  required
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Admin Resolution Notes / Response</label>
                <textarea
                  className="form-input"
                  rows="3"
                  placeholder="Record resolution notes or action taken..."
                  value={enquiryAdminNote}
                  onChange={e => setEnquiryAdminNote(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedEnquiryModal(null)}>Close</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Status</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
