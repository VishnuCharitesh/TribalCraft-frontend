import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (!result.success) {
      setError(result.message);
      return;
    }

    if (!result.user) {
      setError('Unable to verify user details. Please try again.');
      return;
    }

    if (result.user.role === 'artisan' && result.user.approved === false) {
      setError('Your artisan registration is still pending approval.');
      return;
    }

    switch (result.user.role) {
      case 'artisan':
        navigate('/artisan');
        break;
      case 'consultant':
        navigate('/consultant');
        break;
      case 'admin':
        navigate('/admin');
        break;
      case 'customer':
      default:
        navigate('/');
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '4rem auto', textAlign: 'center' }} className="animate-fade-in">
      <div className="glass-card" style={{ padding: '3rem' }}>
        <h1 style={{ marginBottom: '1rem', fontSize: '2.5rem' }}>
          {t('welcome')}
        </h1>
        <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem' }}>
          Sign in to access your tribal craft account
        </p>

        {error && (
          <div style={{ background: 'rgba(244, 67, 54, 0.1)', color: 'var(--error)', padding: '12px', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ position: 'relative' }}>
            <Mail size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
            <input 
              type="email" 
              placeholder={t('email')} 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', paddingLeft: '48px' }}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
            <input 
              type="password" 
              placeholder={t('password')} 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', paddingLeft: '48px' }}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
            {t('login')} <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
