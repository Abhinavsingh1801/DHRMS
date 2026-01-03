import React, { useEffect, useState } from 'react';
import { User, Mail, Phone, MapPin, Briefcase, Calendar, Loader2 } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';
import { supabase } from '../supabaseClient';

const Profile = () => {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState({
        first_name: '',
        last_name: '',
        role: '',
        email: '',
        phone: '',
        address: '',
        join_date: '',
        employee_id: ''
    });

    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();

                if (error) throw error;

                if (data) {
                    setProfile(data);
                }
            }
        } catch (error) {
            console.error('Error fetching profile:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { error } = await supabase
                .from('profiles')
                .update({
                    first_name: profile.first_name,
                    last_name: profile.last_name,
                    phone: profile.phone,
                    address: profile.address
                })
                .eq('id', user.id);

            if (error) throw error;
            setIsEditing(false);
            alert('Profile updated successfully!');
        } catch (error) {
            alert('Error updating profile: ' + error.message);
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '5px' }}>My Profile</h1>
                    <p style={{ color: 'hsl(var(--color-text-muted))' }}>Manage your personal information</p>
                </div>
                {!isEditing && (
                    <Button onClick={() => setIsEditing(true)} variant="outline">
                        Edit Profile
                    </Button>
                )}
            </div>

            <div style={{
                backgroundColor: 'hsl(var(--color-bg-card))',
                borderRadius: 'var(--radius-md)',
                padding: '30px',
                border: '1px solid rgba(255,255,255,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '30px'
            }}>
                {/* Profile Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '30px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '30px' }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        backgroundColor: 'hsl(var(--color-primary))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2.5rem',
                        fontWeight: '600',
                        color: 'white',
                        textTransform: 'uppercase'
                    }}>
                        {profile.first_name?.[0]}{profile.last_name?.[0]}
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '5px' }}>{profile.first_name} {profile.last_name}</h2>
                        <p style={{ color: 'hsl(var(--color-primary))', fontWeight: '500' }}>{profile.role}</p>
                        <p style={{ color: 'hsl(var(--color-text-muted))', fontSize: '0.9rem', marginTop: '5px' }}>ID: {profile.employee_id}</p>
                    </div>
                </div>

                {/* Profile Details Form */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <Input
                        label="First Name"
                        value={profile.first_name || ''}
                        onChange={(e) => isEditing && setProfile({ ...profile, first_name: e.target.value })}
                        id="firstName"
                        icon={User}
                        readOnly={!isEditing}
                    />
                    <Input
                        label="Last Name"
                        value={profile.last_name || ''}
                        onChange={(e) => isEditing && setProfile({ ...profile, last_name: e.target.value })}
                        id="lastName"
                        icon={User}
                        readOnly={!isEditing}
                    />
                    <Input
                        label="Email Address"
                        value={profile.email || ''}
                        onChange={(e) => isEditing && setProfile({ ...profile, email: e.target.value })}
                        id="email"
                        icon={Mail}
                        type="email"
                        readOnly={true} // Email is unique identifier
                    />
                    <Input
                        label="Phone Number"
                        value={profile.phone || ''}
                        onChange={(e) => isEditing && setProfile({ ...profile, phone: e.target.value })}
                        id="phone"
                        icon={Phone}
                        readOnly={!isEditing}
                    />
                    <div style={{ gridColumn: 'span 2' }}>
                        <Input
                            label="Address"
                            value={profile.address || ''}
                            onChange={(e) => isEditing && setProfile({ ...profile, address: e.target.value })}
                            id="address"
                            icon={MapPin}
                            readOnly={!isEditing}
                        />
                    </div>
                    <Input
                        label="Designation/Role"
                        value={profile.role || ''}
                        onChange={(e) => isEditing && setProfile({ ...profile, role: e.target.value })}
                        id="role"
                        icon={Briefcase}
                        readOnly={true}
                    />
                    <Input
                        label="Date of Joining"
                        value={profile.join_date || ''}
                        onChange={(e) => isEditing && setProfile({ ...profile, join_date: e.target.value })}
                        id="joinDate"
                        icon={Calendar}
                        readOnly={true}
                    />
                </div>

                {isEditing && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '10px' }}>
                        <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
                        <Button variant="primary" onClick={updateProfile}>Save Changes</Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
