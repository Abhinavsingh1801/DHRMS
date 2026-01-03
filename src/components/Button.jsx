import React from 'react';

const Button = ({ children, onClick, variant = 'primary', fullWidth = false, type = 'button' }) => {
    const baseStyle = {
        padding: '12px 24px',
        borderRadius: 'var(--radius-sm)',
        border: 'none',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
        width: fullWidth ? '100%' : 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px'
    };

    const variants = {
        primary: {
            backgroundColor: 'hsl(var(--color-primary))',
            color: 'white',
            boxShadow: '0 4px 14px 0 rgba(100, 50, 255, 0.39)'
        },
        secondary: {
            backgroundColor: 'hsl(var(--color-bg-hover))',
            color: 'hsl(var(--color-text-main))',
        },
        outline: {
            backgroundColor: 'transparent',
            border: '1px solid hsl(var(--color-primary))',
            color: 'hsl(var(--color-primary))'
        }
    };

    return (
        <button
            type={type}
            onClick={onClick}
            style={{ ...baseStyle, ...variants[variant] }}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                if (variant === 'primary') e.currentTarget.style.boxShadow = '0 6px 20px rgba(100, 50, 255, 0.23)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                if (variant === 'primary') e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(100, 50, 255, 0.39)';
            }}
        >
            {children}
        </button>
    );
};

export default Button;
