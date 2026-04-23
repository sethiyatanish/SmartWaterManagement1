import React, { useState } from 'react';
import { login, register } from '../services/api';

interface AuthProps {
    onAuthSuccess: (user: any) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: '',
        email: ''
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setIsLoading(true);

        // Validation
        if (!formData.username || !formData.password) {
            setError('Username and Password are required');
            setIsLoading(false);
            return;
        }

        try {
            if (isLogin) {
                const user = await login({ username: formData.username, password: formData.password });
                if (user) {
                    setSuccessMsg('Login successful! Entering workspace...');
                    setTimeout(() => onAuthSuccess(user), 1000);
                } else {
                    setError('Invalid username or password');
                }
            } else {
                if (!formData.fullName || !formData.email) {
                    setError('All fields are required for registration');
                    setIsLoading(false);
                    return;
                }
                const newUser = await register(formData);
                if (newUser) {
                    setSuccessMsg('Registration successful! Entering workspace...');
                    setTimeout(() => onAuthSuccess(newUser), 1000);
                }
            }
        } catch (err: any) {
            console.error('Auth Error:', err);
            const errorData = err.response?.data;
            if (typeof errorData === 'object' && errorData.message) {
                setError(errorData.message);
            } else if (typeof errorData === 'object' && errorData.error) {
                setError(errorData.error);
            } else if (typeof errorData === 'string' && errorData.length < 100) {
                setError(errorData);
            } else {
                setError('Connection error. Please ensure the backend is running.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ 
            height: '100vh', 
            width: '100vw',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            overflow: 'hidden',
            position: 'fixed',
            top: 0,
            left: 0
        }}>
            <div className="glass-panel animate-fade-in" style={{ 
                padding: '40px', 
                width: '100%',
                maxWidth: '400px',
                margin: '20px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '10px' }}>✨</div>
                    <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{isLogin ? 'Sign In' : 'Join Us'}</h2>
                    <p style={{ color: '#64748b', marginTop: '8px' }}>
                        {isLogin ? 'Access your collaborative workspace' : 'Create an account to start editing'}
                    </p>
                </div>
                
                {error && (
                    <div style={{ 
                        background: '#fef2f2', 
                        color: '#ef4444', 
                        padding: '12px', 
                        borderRadius: '8px', 
                        marginBottom: '20px', 
                        textAlign: 'center',
                        fontSize: '0.9rem',
                        border: '1px solid #fecaca'
                    }}>
                        {error}
                    </div>
                )}

                {successMsg && (
                    <div style={{ 
                        background: '#f0fdf4', 
                        color: '#16a34a', 
                        padding: '12px', 
                        borderRadius: '8px', 
                        marginBottom: '20px', 
                        textAlign: 'center',
                        fontSize: '0.9rem',
                        border: '1px solid #bbf7d0'
                    }}>
                        {successMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {!isLogin && (
                        <>
                            <input 
                                type="text" placeholder="Full Name" required 
                                style={{ width: '100%' }}
                                onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
                            />
                            <input 
                                type="email" placeholder="Email Address" required 
                                style={{ width: '100%' }}
                                onChange={(e) => setFormData({...formData, email: e.target.value})} 
                            />
                        </>
                    )}
                    <input 
                        type="text" placeholder="Username" required 
                        style={{ width: '100%' }}
                        onChange={(e) => setFormData({...formData, username: e.target.value})} 
                    />
                    <input 
                        type="password" placeholder="Password" required 
                        style={{ width: '100%' }}
                        onChange={(e) => setFormData({...formData, password: e.target.value})} 
                    />
                    
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        style={{ 
                            marginTop: '10px', 
                            height: '45px', 
                            fontSize: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: isLoading ? 0.7 : 1
                        }}
                    >
                        {isLoading ? 'Processing...' : (isLogin ? 'Login to Dashboard' : 'Create Account')}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '25px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem' }}>
                        {isLogin ? "Don't have an account?" : "Already have an account?"} 
                        <button 
                            type="button"
                            onClick={() => setIsLogin(!isLogin)} 
                            style={{ 
                                background: 'transparent', 
                                color: '#6366f1', 
                                padding: '0 5px', 
                                boxShadow: 'none',
                                textDecoration: 'underline',
                                fontWeight: 600,
                                width: 'auto',
                                cursor: 'pointer'
                            }}
                        >
                            {isLogin ? 'Register' : 'Login'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Auth;
