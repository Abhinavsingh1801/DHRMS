import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { UserCircle, LogOut, ChevronDown, Rocket, Moon, Sun, Monitor } from 'lucide-react';
import { supabase } from '../supabaseClient';

const Layout = () => {
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    // Theme State
    // Options: 'dark' (default), 'light', 'ultra-dark'
    const [theme, setTheme] = useState(localStorage.getItem('dhrms-theme') || 'dark');

    useEffect(() => {
        // Apply theme to body
        document.body.className = ''; // clear
        if (theme === 'light') document.body.classList.add('theme-light');
        if (theme === 'ultra-dark') document.body.classList.add('theme-ultra-dark');

        localStorage.setItem('dhrms-theme', theme);
    }, [theme]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    // Nav Link Style helper
    const navLinkStyle = ({ isActive }) => ({
        textDecoration: 'none',
        color: isActive ? 'hsl(var(--color-text-main))' : 'hsl(var(--color-text-muted))',
        fontWeight: isActive ? '600' : '500',
        padding: '20px 15px',
        borderBottom: isActive ? '2px solid hsl(var(--color-primary))' : '2px solid transparent',
        transition: 'all 0.2s ease',
        fontSize: '0.95rem'
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: 'hsl(var(--color-bg-dark))', color: 'hsl(var(--color-text-main))' }}>

            {/* TOP NAVIGATION BAR */}
            <header style={{
                height: '70px',
                width: '100%',
                backgroundColor: 'hsl(var(--color-bg-card))',
                borderBottom: '1px solid var(--color-border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 40px',
                zIndex: 100,
                transition: 'background-color 0.3s ease'
            }}>
                {/* Logo Section */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '35px', height: '35px', borderRadius: '8px',
                        background: 'linear-gradient(135deg, hsl(var(--color-primary)), hsl(var(--color-primary-dark)))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <Rocket size={20} color="white" />
                    </div>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'hsl(var(--color-text-main))' }}>D-HRMS</span>
                </div>

                {/* Navigation Links */}
                <nav style={{ display: 'flex', gap: '10px' }}>
                    <NavLink to="/dashboard" style={navLinkStyle}>Employees</NavLink>
                    <NavLink to="/attendance" style={navLinkStyle}>Attendance</NavLink>
                    <NavLink to="/leaves" style={navLinkStyle}>Time Off</NavLink>
                    <NavLink to="/salary" style={navLinkStyle}>Salary</NavLink>
                </nav>

                {/* Right Side: Theme + Profile */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

                    {/* Theme Toggles (Simple Icons) */}
                    <div style={{ display: 'flex', background: 'hsl(var(--color-bg-hover))', padding: '4px', borderRadius: '20px' }}>
                        <button
                            onClick={() => setTheme('light')}
                            title="Light Mode"
                            style={{
                                background: theme === 'light' ? 'hsl(var(--color-bg-card))' : 'transparent',
                                border: 'none', borderRadius: '50%', width: '28px', height: '28px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: theme === 'light' ? 'orange' : 'hsl(var(--color-text-muted))',
                                boxShadow: theme === 'light' ? 'var(--shadow-sm)' : 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <Sun size={14} />
                        </button>
                        <button
                            onClick={() => setTheme('dark')}
                            title="Dark Mode"
                            style={{
                                background: theme === 'dark' ? 'hsl(var(--color-bg-card))' : 'transparent',
                                border: 'none', borderRadius: '50%', width: '28px', height: '28px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: theme === 'dark' ? 'hsl(var(--color-primary))' : 'hsl(var(--color-text-muted))',
                                boxShadow: theme === 'dark' ? 'var(--shadow-sm)' : 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <Moon size={14} />
                        </button>
                        <button
                            onClick={() => setTheme('ultra-dark')}
                            title="Ultra Dark (OLED)"
                            style={{
                                background: theme === 'ultra-dark' ? 'hsl(var(--color-bg-card))' : 'transparent',
                                border: 'none', borderRadius: '50%', width: '28px', height: '28px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: theme === 'ultra-dark' ? 'white' : 'hsl(var(--color-text-muted))',
                                boxShadow: theme === 'ultra-dark' ? 'var(--shadow-sm)' : 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <Monitor size={14} />
                        </button>
                    </div>

                    {/* Profile Section */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '10px',
                                background: 'transparent', border: 'none',
                                cursor: 'pointer', padding: '5px'
                            }}
                        >
                            <div style={{
                                width: '35px', height: '35px', borderRadius: '50%',
                                background: 'hsl(var(--color-bg-hover))',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'hsl(var(--color-text-muted))'
                            }}>
                                <UserCircle size={20} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                <span style={{ fontSize: '0.9rem', color: 'hsl(var(--color-text-main))', fontWeight: '500' }}>User Profile</span>
                            </div>
                            <ChevronDown size={14} color="hsl(var(--color-text-muted))" />
                        </button>

                        {/* Dropdown Menu */}
                        {isProfileOpen && (
                            <div style={{
                                position: 'absolute', top: '100%', right: 0,
                                marginTop: '10px',
                                width: '150px',
                                background: 'hsl(var(--color-bg-card))',
                                border: '1px solid var(--color-border-subtle)',
                                borderRadius: '8px',
                                boxShadow: 'var(--shadow-md)',
                                overflow: 'hidden'
                            }}>
                                <div
                                    onClick={() => { setIsProfileOpen(false); navigate('/profile'); }}
                                    style={{
                                        padding: '12px 15px', color: 'hsl(var(--color-text-main))', fontSize: '0.9rem', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        borderBottom: '1px solid var(--color-border-subtle)'
                                    }}
                                >
                                    <UserCircle size={16} /> My Profile
                                </div>
                                <div
                                    onClick={handleLogout}
                                    style={{
                                        padding: '12px 15px', color: 'var(--color-error)', fontSize: '0.9rem', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', gap: '8px'
                                    }}
                                >
                                    <LogOut size={16} /> Log Out
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main style={{
                flex: 1,
                overflowY: 'auto',
                backgroundColor: 'hsl(var(--color-bg-dark))',
                padding: '30px 40px',
                transition: 'background-color 0.3s ease'
            }}>
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
