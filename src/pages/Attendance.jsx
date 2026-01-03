import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import Button from '../components/Button';
import { supabase } from '../supabaseClient';

const Attendance = () => {
  const [loading, setLoading] = useState(true);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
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

      // 1. Check if checked in today
      const today = new Date().toISOString().split('T')[0];
      const { data: todayData } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();

      if (todayData) {
        setCurrentSession(todayData);
        if (todayData.check_in && !todayData.check_out) {
          setIsCheckedIn(true);
        }
      }

      // 2. Fetch History
      let query = supabase.from('attendance').select('*, profiles(first_name, last_name, employee_id)');

      if (!admin) {
        query = query.eq('user_id', user.id);
      }

      const { data: historyData } = await query.order('date', { ascending: false });

      if (historyData) setAttendanceHistory(historyData);

    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckInOut = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const now = new Date();
      const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const today = now.toISOString().split('T')[0];

      if (!isCheckedIn) {
        // Check In
        const { error } = await supabase
          .from('attendance')
          .insert({
            user_id: user.id,
            date: today,
            check_in: timeString,
            status: now.getHours() > 9 ? 'Late' : 'Present', // Late if after 9 AM
            work_hours: '-'
          });

        if (error) throw error;
        setIsCheckedIn(true);
      } else {
        // Check Out
        // Calculate work hours mock (in real app, use timestamp diff)
        const workHours = '9h 00m'; // Placeholder logic

        const { error } = await supabase
          .from('attendance')
          .update({
            check_out: timeString,
            work_hours: workHours
          })
          .eq('id', currentSession.id);

        if (error) throw error;
        setIsCheckedIn(false);
      }

      // Refresh data
      fetchAttendance();

    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Present': return '#10b981'; // Green
      case 'Absent': return '#ef4444';  // Red
      case 'Late': return '#f59e0b';    // Amber
      case 'Half Day': return '#3b82f6'; // Blue
      default: return '#9ca3af';        // Gray
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}><Loader2 className="animate-spin" /></div>;

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

      {/* Page Header */}
      <div style={{ marginBottom: '30px', borderBottom: '1px solid var(--color-border-subtle)', paddingBottom: '20px' }}>
        <h1 style={{ fontSize: '1.8rem', margin: '0 0 5px 0' }}>Attendance</h1>
        <p style={{ color: 'hsl(var(--color-text-muted))', margin: 0 }}>
          {isAdmin ? 'Monitor employee check-ins and check-outs.' : 'View your daily attendance logs.'}
        </p>
      </div>

      {/* Date & Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div style={{
          background: 'hsl(var(--color-bg-card))',
          padding: '10px 20px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border-subtle)',
          display: 'flex', alignItems: 'center', gap: '10px'
        }}>
          <CalendarIcon size={18} color="hsl(var(--color-primary))" />
          <span style={{ fontWeight: '500' }}>{todayStr}</span>
        </div>

        {!isAdmin && (
          <Button
            variant={isCheckedIn ? 'outline' : 'primary'}
            onClick={handleCheckInOut}
            style={{
              minWidth: '160px',
              backgroundColor: isCheckedIn ? 'transparent' : 'hsl(var(--color-primary))',
              borderColor: isCheckedIn ? 'hsl(var(--color-error))' : 'transparent',
              color: isCheckedIn ? 'hsl(var(--color-error))' : 'hsl(var(--color-text-inverse))'
            }}
          >
            {isCheckedIn ? 'Check Out' : 'Check In'}
          </Button>
        )}
      </div>

      {/* Main Table Card */}
      <div style={{
        backgroundColor: 'hsl(var(--color-bg-card))',
        borderRadius: 'var(--radius-md)',
        border: '1px solid rgba(255,255,255,0.05)',
        overflow: 'hidden' // For rounded corners on table
      }}>

        {/* Table Header Row (Custom to match wireframe dark header) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isAdmin ? '2fr 1.5fr 1fr 1fr 1fr 1fr' : '1.5fr 1fr 1fr 1fr 1fr',
          padding: '20px',
          backgroundColor: 'var(--color-bg-overlay)',
          borderBottom: '1px solid var(--color-border-subtle)',
          fontWeight: '600',
          color: 'hsl(var(--color-text-muted))',
          fontSize: '0.9rem',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          {isAdmin && <div>Employee</div>}
          <div>Date</div>
          <div>Status</div>
          <div>Check In</div>
          <div>Check Out</div>
          <div>Work Hours</div>
        </div>

        {/* Table Body */}
        <div>
          {attendanceHistory.length > 0 ? attendanceHistory.map((record, index) => (
            <div key={index} style={{
              display: 'grid',
              gridTemplateColumns: isAdmin ? '2fr 1.5fr 1fr 1fr 1fr 1fr' : '1.5fr 1fr 1fr 1fr 1fr',
              padding: '20px',
              borderBottom: '1px solid var(--color-border-subtle)',
              alignItems: 'center',
              fontSize: '0.95rem',
              transition: 'background 0.2s',
              ':hover': { backgroundColor: 'var(--color-bg-hover)' }
            }}>
              {isAdmin && (
                <div>
                  <div style={{ fontWeight: '500', color: 'hsl(var(--color-text-main))' }}>{record.profiles?.first_name} {record.profiles?.last_name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'hsl(var(--color-text-muted))' }}>{record.profiles?.employee_id}</div>
                </div>
              )}
              <div style={{ color: 'hsl(var(--color-text-muted))' }}>{record.date}</div>
              <div>
                <span style={{
                  padding: '4px 10px',
                  borderRadius: '4px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  backgroundColor: `${getStatusColor(record.status)}20`, // 20% opacity
                  color: getStatusColor(record.status),
                  border: `1px solid ${getStatusColor(record.status)}40`
                }}>
                  {record.status || '-'}
                </span>
              </div>
              <div style={{ fontWeight: '500' }}>{record.check_in || '--:--'}</div>
              <div style={{ fontWeight: '500' }}>{record.check_out || '--:--'}</div>
              <div style={{ color: 'hsl(var(--color-text-muted))' }}>{record.work_hours || '-'}</div>
            </div>
          )) : (
            <div style={{ padding: '60px', textAlign: 'center', color: 'hsl(var(--color-text-muted))' }}>
              <Clock size={40} style={{ opacity: 0.3, marginBottom: '10px' }} />
              <p>No attendance records found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Attendance;
