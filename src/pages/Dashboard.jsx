import React, { useEffect, useState } from 'react';
import { Search, Filter, User, Loader2, Mail, Phone, MapPin } from 'lucide-react';
import { supabase } from '../supabaseClient';

// Employee Card Component
const EmployeeCard = ({ profile }) => (
    <div style={{
        backgroundColor: 'hsl(var(--color-bg-card))',
        borderRadius: 'var(--radius-md)',
        padding: '25px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        border: '1px solid var(--color-border-subtle)',
        boxShadow: 'var(--shadow-sm)',
        transition: 'transform 0.2s',
        cursor: 'pointer'
    }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
        {/* Profile Image / Placeholder */}
        <div style={{
            width: '80px', height: '80px',
            borderRadius: '50%',
            backgroundColor: 'hsl(var(--color-bg-hover))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '15px',
            overflow: 'hidden',
            border: '2px solid hsl(var(--color-primary))'
        }}>
            <User size={40} color="hsl(var(--color-text-muted))" />
        </div>

        {/* Info */}
        <h3 style={{ fontSize: '1.1rem', margin: '0 0 5px 0' }}>{profile.first_name} {profile.last_name}</h3>
        <p style={{ color: 'hsl(var(--color-primary))', fontSize: '0.9rem', margin: '0 0 10px 0', fontWeight: '500' }}>
            {profile.role || 'Employee'}
        </p>
        <p style={{ color: 'hsl(var(--color-text-muted))', fontSize: '0.8rem', margin: '0' }}>
            {profile.employee_id || 'ID: --'}
        </p>

        {/* Divider */}
        <div style={{ width: '100%', height: '1px', background: 'var(--color-border-subtle)', margin: '15px 0' }}></div>

        {/* Contact Icons (Mock/Visual only for now) */}
        <div style={{ display: 'flex', gap: '15px', color: 'hsl(var(--color-text-muted))' }}>
            <div title={profile.email}><Mail size={16} /></div>
            <div title={profile.phone || 'No Phone'}><Phone size={16} /></div>
            <div title={profile.address || 'No Address'}><MapPin size={16} /></div>
        </div>
    </div>
);

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('first_name');

            if (error) throw error;
            if (data) setEmployees(data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter Logic
    const filteredEmployees = employees.filter(emp => {
        const full = `${emp.first_name} ${emp.last_name}`.toLowerCase();
        const id = (emp.employee_id || '').toLowerCase();
        const search = searchTerm.toLowerCase();
        return full.includes(search) || id.includes(search);
    });

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div>
            {/* Header / Search Bar */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '30px',
                flexWrap: 'wrap',
                gap: '20px'
            }}>
                <div>
                    {/* Counts */}
                    <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Employees <span style={{ fontSize: '1rem', color: 'hsl(var(--color-text-muted))', fontWeight: 'normal' }}>({employees.length})</span></h1>
                </div>

                <div style={{ display: 'flex', gap: '15px', flex: 1, maxWidth: '500px' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--color-text-muted))' }} />
                        <input
                            type="text"
                            placeholder="Search by name or ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 12px 12px 40px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--color-border-subtle)',
                                background: 'hsl(var(--color-bg-card))',
                                color: 'hsl(var(--color-text-main))',
                                outline: 'none'
                            }}
                        />
                    </div>
                    <button style={{
                        padding: '0 15px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--color-border-subtle)',
                        background: 'hsl(var(--color-bg-card))',
                        color: 'hsl(var(--color-text-main))',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <Filter size={18} />
                        Filter
                    </button>
                </div>
            </div>

            {/* Employee Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '25px'
            }}>
                {filteredEmployees.map(emp => (
                    <EmployeeCard key={emp.id} profile={emp} />
                ))}
            </div>

            {filteredEmployees.length === 0 && (
                <div style={{ textAlign: 'center', padding: '50px', color: 'hsl(var(--color-text-muted))' }}>
                    No employees found matching "{searchTerm}"
                </div>
            )}
        </div>
    );
};

export default Dashboard;
