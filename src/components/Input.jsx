import React from 'react';

const Input = ({ label, type = 'text', placeholder, value, onChange, icon: Icon, id }) => {
    return (
        <div className="input-group" style={{ marginBottom: 'var(--spacing-md)' }}>
            {label && (
                <label
                    htmlFor={id}
                    style={{
                        display: 'block',
                        marginBottom: 'var(--spacing-sm)',
                        fontSize: '0.9rem',
                        color: 'hsl(var(--color-text-muted))'
                    }}
                >
                    {label}
                </label>
            )}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                {Icon && (
                    <Icon
                        size={18}
                        style={{
                            position: 'absolute',
                            left: '12px',
                            color: 'hsl(var(--color-text-muted))'
                        }}
                    />
                )}
                <input
                    id={id}
                    type={type}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    style={{
                        width: '100%',
                        padding: Icon ? '10px 10px 10px 40px' : '10px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid hsl(var(--color-bg-hover))',
                        backgroundColor: 'hsl(var(--color-bg-card))',
                        color: 'hsl(var(--color-text-main))',
                        fontSize: '1rem',
                        outline: 'none',
                        transition: 'border-color var(--transition-fast)'
                    }}
                    onFocus={(e) => e.target.style.borderColor = 'hsl(var(--color-primary))'}
                    onBlur={(e) => e.target.style.borderColor = 'hsl(var(--color-bg-hover))'}
                />
            </div>
        </div>
    );
};

export default Input;
