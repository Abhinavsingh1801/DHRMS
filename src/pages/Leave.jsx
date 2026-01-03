import React, { useState, useEffect } from 'react';
import { FileText, Plus, CheckCircle, Clock, XCircle, Loader2, Check, X, Calendar, Wallet } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import { supabase } from '../supabaseClient';

const Leave = () => {
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('Time Off');

  const [formData, setFormData] = useState({
    type: 'Sick Leave',
    start_date: '',
    end_date: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check Role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      const admin = profile?.role === 'Admin';
      setIsAdmin(admin);

      let query = supabase.from('leaves').select('*, profiles(first_name, last_name, employee_id)');

      if (!admin) {
        // Employee: See only own leaves
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setLeaveHistory(data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const { error } = await supabase
        .from('leaves')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;
      fetchLeaves(); // Refresh
    } catch (error) {
      alert("Error updating status: " + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase
        .from('leaves')
        .insert({
          user_id: user.id,
          type: formData.type,
          start_date: formData.start_date,
          end_date: formData.end_date,
          reason: formData.reason,
          status: 'Pending'
        });

      if (error) throw error;

      alert('Leave request submitted!');
      setShowForm(false);
      setFormData({ type: 'Sick Leave', start_date: '', end_date: '', reason: '' });
      fetchLeaves();

    } catch (error) {
      alert('Error submitting leave: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !showForm && leaveHistory.length === 0) return <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}><Loader2 className="animate-spin" /></div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

      {/* Header Tabs Pattern (Wireframe Match) */}
      <div style={{
        display: 'flex',
        gap: '30px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        marginBottom: '30px',
        paddingBottom: '0'
      }}>
        {['Time Off', 'Allocation', isAdmin ? 'Requests (Admin)' : 'History'].map(tab => (
          <div
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 0',
              cursor: 'pointer',
              color: activeTab === tab ? 'hsl(var(--color-text-main))' : 'hsl(var(--color-text-muted))',
              borderBottom: activeTab === tab ? '2px solid hsl(var(--color-primary))' : '2px solid transparent',
              fontWeight: activeTab === tab ? '600' : '400',
              marginBottom: '-1px'
            }}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* Main Content based on Tab */}
      {activeTab === 'Time Off' && (
        <div>
          {/* Top Section: Balance Card & Action */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>

            {/* Balance Card (Wireframe Style) */}
            <div style={{
              background: 'hsl(var(--color-bg-card))',
              borderRadius: 'var(--radius-md)',
              padding: '25px',
              border: '1px solid rgba(255,255,255,0.05)',
              width: '300px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                <div style={{ padding: '8px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px' }}>
                  <Wallet size={20} color="#10b981" />
                </div>
                <span style={{ fontSize: '0.9rem', color: 'hsl(var(--color-text-muted))' }}>Paid Time Off</span>
              </div>

              <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0 0 5px 0' }}>12 <span style={{ fontSize: '1rem', fontWeight: 'normal', color: 'hsl(var(--color-text-muted))' }}>Days</span></h2>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'hsl(var(--color-text-muted))' }}>Available Balance</p>

              {/* Progress Bar Mock */}
              <div style={{ marginTop: '20px', height: '6px', background: 'var(--color-bg-overlay)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: '60%', height: '100%', background: '#10b981' }}></div>
              </div>
            </div>

            {/* Apply Button */}
            {!isAdmin && (
              <Button onClick={() => setShowForm(true)} variant="primary">
                <Plus size={18} /> Request Time Off
              </Button>
            )}
          </div>

          {/* Request Form Modal */}
          {showForm && (
            <div style={{
              position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
              background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)',
              zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center'
            }}>
              <div style={{
                background: 'hsl(var(--color-bg-card))', width: '500px', padding: '30px',
                borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0 }}>Request Time Off</h3>
                  <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={20} /></button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'hsl(var(--color-text-muted))' }}>Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      style={{
                        width: '100%', padding: '12px', background: 'hsl(var(--color-bg-dark))',
                        border: '1px solid var(--color-border-subtle)', color: 'white', borderRadius: '4px'
                      }}
                    >
                      <option>Sick Leave</option>
                      <option>Casual Leave</option>
                      <option>Paid Time Off</option>
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <Input type="date" label="Start Date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} />
                    <Input type="date" label="End Date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} />
                  </div>

                  <Input label="Reason" placeholder="Description..." value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} />

                  <Button type="submit" variant="primary" style={{ marginTop: '10px' }} fullWidth disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" /> : 'Submit Request'}
                  </Button>
                </form>
              </div>
            </div>
          )}

          {/* Recent Requests Table */}
          <div>
            <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Recent Requests</h3>
            <div style={{
              backgroundColor: 'hsl(var(--color-bg-card))',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(255,255,255,0.05)',
              overflow: 'hidden'
            }}>
              {/* Header */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: isAdmin ? '2fr 1.5fr 1.5fr 1fr 1fr' : '1.5fr 1.5fr 1.5fr 1fr',
                padding: '15px 20px',
                backgroundColor: 'var(--color-bg-overlay)',
                borderBottom: '1px solid var(--color-border-subtle)',
                fontWeight: '600',
                color: 'hsl(var(--color-text-muted))',
                fontSize: '0.85rem',
                textTransform: 'uppercase'
              }}>
                {isAdmin && <div>Employee</div>}
                <div>Type</div>
                <div>Duration</div>
                <div>Status</div>
                {isAdmin && <div>Actions</div>}
              </div>

              {/* Body */}
              {leaveHistory.map((leave, idx) => (
                <div key={idx} style={{
                  display: 'grid',
                  gridTemplateColumns: isAdmin ? '2fr 1.5fr 1.5fr 1fr 1fr' : '1.5fr 1.5fr 1.5fr 1fr',
                  padding: '20px',
                  borderBottom: '1px solid var(--color-border-subtle)',
                  alignItems: 'center',
                  fontSize: '0.95rem'
                }}>
                  {isAdmin && (
                    <div>
                      <div style={{ fontWeight: '500' }}>{leave.profiles?.first_name} {leave.profiles?.last_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'hsl(var(--color-text-muted))' }}>{leave.profiles?.employee_id}</div>
                    </div>
                  )}
                  <div>
                    <span style={{ fontWeight: '500' }}>{leave.type}</span>
                    <div style={{ fontSize: '0.8rem', color: 'hsl(var(--color-text-muted))', marginTop: '2px' }}>{leave.reason}</div>
                  </div>
                  <div>
                    <div>{leave.start_date} <span style={{ color: 'hsl(var(--color-text-muted))' }}>to</span> {leave.end_date}</div>
                  </div>
                  <div>
                    <span style={{
                      padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600',
                      backgroundColor: leave.status === 'Approved' ? 'rgba(16, 185, 129, 0.1)' : leave.status === 'Rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: leave.status === 'Approved' ? '#10b981' : leave.status === 'Rejected' ? '#ef4444' : '#f59e0b'
                    }}>
                      {leave.status}
                    </span>
                  </div>
                  {isAdmin && leave.status === 'Pending' && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => handleStatusUpdate(leave.id, 'Approved')} style={{ background: 'var(--color-success)', border: 'none', borderRadius: '4px', padding: '5px', cursor: 'pointer', color: 'black' }}><Check size={16} /></button>
                      <button onClick={() => handleStatusUpdate(leave.id, 'Rejected')} style={{ background: 'var(--color-error)', border: 'none', borderRadius: '4px', padding: '5px', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
                    </div>
                  )}
                </div>
              ))}

              {leaveHistory.length === 0 && (
                <div style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--color-text-muted))' }}>
                  No leave requests found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Placeholder for other tabs */}
      {activeTab !== 'Time Off' && (
        <div style={{ padding: '40px', textAlign: 'center', color: 'hsl(var(--color-text-muted))', background: 'hsl(var(--color-bg-card))', borderRadius: 'var(--radius-md)' }}>
          <Clock size={40} style={{ opacity: 0.3, marginBottom: '20px' }} />
          <h3>Coming Soon</h3>
          <p>The {activeTab} module is currently under development.</p>
        </div>
      )}

    </div>
  );
};

export default Leave;
