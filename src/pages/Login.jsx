import React, { useState } from 'react';
import { User, Lock, Mail, ArrowRight, Loader2, Phone, Upload, CheckCircle } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        phone: '',
        confirmPassword: ''
    });

    const generateEmployeeId = async (first, last) => {
        // Format: OI (Odoo India) + First2 + Last2 + Year + Serial (4 digits)
        const f = first ? first.substring(0, 2).toUpperCase() : 'XX';
        const l = last ? last.substring(0, 2).toUpperCase() : 'XX';
        const year = new Date().getFullYear();

        try {
            // Get current count of users to generate serial
            const { count, error } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            if (error) {
                console.error("Error fetching count", error);
                return `OI${f}${l}${year}0001`; // Fallback
            }

            const serial = (count + 1).toString().padStart(4, '0');
            return `OI${f}${l}${year}${serial}`;

        } catch (err) {
            return `OI${f}${l}${year}0001`; // Fallback
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                // Sign In
                const { data, error } = await supabase.auth.signInWithPassword({
                    email: formData.email,
                    password: formData.password,
                });

                if (error) throw error;
                navigate('/dashboard');

            } else {
                // Sign Up
                if (formData.password !== formData.confirmPassword) {
                    throw new Error("Passwords do not match");
                }

                const empId = await generateEmployeeId(formData.firstName, formData.lastName);

                const { data, error } = await supabase.auth.signUp({
                    email: formData.email,
                    password: formData.password,
                    options: {
                        data: {
                            first_name: formData.firstName,
                            last_name: formData.lastName,
                            employee_id: empId,
                            phone: formData.phone, // Passing phone to metadata
                            role: 'Employee'
                        },
                    },
                });

                if (error) throw error;

                if (data.session) {
                    // Auto-login if session is returned (Email Confirm is OFF)
                    alert(`Signup successful! Your Employee ID is: ${empId}\nLogging you in...`);
                    navigate('/dashboard');
                } else {
                    // Email Confirmation IS required
                    alert(`Signup successful! Your Employee ID is: ${empId}\n\nIMPORTANT: Please check your email to confirm your account before logging in.`);
                    setIsLogin(true);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            background: 'radial-gradient(circle at 50% 50%, hsl(var(--color-bg-card)) 0%, hsl(var(--color-bg-dark)) 100%)',
            padding: '20px'
        }}>
            <div style={{
                backgroundColor: 'rgba(30, 30, 40, 0.6)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '40px',
                borderRadius: 'var(--radius-lg)',
                width: '100%',
                maxWidth: isLogin ? '450px' : '800px', // Wider implementation for Sign Up as per image
                boxShadow: 'var(--shadow-glow)',
                transition: 'max-width 0.3s ease'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{
                        margin: '0 auto 20px',
                        width: '80px',
                        height: '30px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '4px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.7rem', color: 'hsl(var(--color-text-muted))'
                    }}>
                        App/Web Logo
                    </div>
                    {/* Only show Title on Login mode or strict adherence to image which removes title */}
                    {isLogin && (
                        <h1 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>Sign in Page</h1>
                    )}
                    {!isLogin && (
                        <h1 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>Sign Up Page</h1>
                    )}
                </div>

                {error && (
                    <div style={{
                        backgroundColor: 'rgba(255, 50, 50, 0.1)',
                        color: 'var(--color-error)',
                        padding: '10px',
                        borderRadius: 'var(--radius-sm)',
                        marginBottom: '20px',
                        fontSize: '0.9rem',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {isLogin ? (
                        // Login Layout (Simple Column)
                        <>
                            <Input
                                id="email"
                                label="Login Id/Email"
                                placeholder="email@company.com"
                                icon={Mail}
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                            <Input
                                id="password"
                                label="Password"
                                placeholder="••••••••"
                                icon={Lock}
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </>
                    ) : (
                        // Sign Up Layout (Two Columns as per image)
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 2fr', gap: '30px' }}>
                            {/* Left Side (Image/Branding placeholder - simulating the "Enchanting Echidna" green block from image) */}
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRight: '1px solid rgba(255,255,255,0.1)',
                                paddingRight: '20px'
                            }}>
                                <div style={{
                                    width: '100px', height: '100px',
                                    background: 'hsl(var(--color-primary))',
                                    borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    marginBottom: '20px',
                                    position: 'relative'
                                }}>
                                    <User size={50} color="white" />
                                    <div style={{
                                        position: 'absolute', bottom: 0, right: 0,
                                        background: 'blue', borderRadius: '50%', padding: '5px',
                                        cursor: 'pointer'
                                    }}>
                                        <Upload size={12} color="white" />
                                    </div>
                                </div>
                                <p style={{ color: 'hsl(var(--color-text-muted))', fontSize: '0.8rem' }}>Upload Logo</p>
                            </div>

                            {/* Right Side (Form Fields) */}
                            <div style={{ display: 'grid', gap: '15px' }}>
                                <Input
                                    id="firstName"
                                    label="First Name"
                                    placeholder="John"
                                    value={formData.firstName}
                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                />
                                <Input
                                    id="lastName"
                                    label="Last Name"
                                    placeholder="Doe"
                                    value={formData.lastName}
                                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                />
                                <Input
                                    id="email"
                                    label="Email"
                                    placeholder="john@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                                <Input
                                    id="phone"
                                    label="Phone"
                                    placeholder="+91 98765 43210"
                                    icon={Phone}
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <Input
                                        id="password"
                                        label="Password"
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <Input
                                        id="confirmPassword"
                                        label="Confirm Password"
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ marginTop: '30px' }}>
                        <Button type="submit" fullWidth variant="primary" disabled={loading} style={{
                            background: isLogin ? 'linear-gradient(90deg, #a855f7, #ec4899)' : 'linear-gradient(90deg, #10b981, #3b82f6)'
                        }}>
                            {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'SIGN IN' : 'SIGN UP')}
                        </Button>
                    </div>

                    <div style={{ marginTop: '20px', textAlign: 'center' }}>
                        <button
                            type="button"
                            onClick={() => { setIsLogin(!isLogin); setError(''); }}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'hsl(var(--color-text-muted))',
                                textDecoration: 'underline',
                                cursor: 'pointer',
                                fontSize: '0.9rem'
                            }}
                        >
                            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                        </button>
                    </div>
                </form>
            </div>

            {!isLogin && (
                <div style={{
                    position: 'absolute', bottom: '20px',
                    background: 'rgba(0,0,0,0.5)', padding: '15px', borderRadius: '10px',
                    maxWidth: '600px', fontSize: '0.8rem', color: '#ccc'
                }}>
                    <strong>Note:</strong>
                    <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                        <li>ID Format: OI + First2 + Last2 + Year + Serial (e.g. OIJODO20220001)</li>
                        <li>Passwords can be changed later.</li>
                        <li>Phone number is required.</li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default Login;
