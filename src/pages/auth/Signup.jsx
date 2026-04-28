import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { User, Mail, Lock, Briefcase, ShieldCheck, LayoutDashboard } from 'lucide-react';

const Signup = () => {
  const [step, setStep] = useState(1); // 1: form, 2: OTP verification
  const [role, setRole] = useState('customer'); // 'customer', 'artisan', 'consultant', 'admin'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [otp, setOtp] = useState('');
  const [tempUser, setTempUser] = useState(null);
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  
  const { signup, verifyOtp } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const validatePassword = (pwd) => {
    const minLength = pwd.length >= 8;
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(pwd);
    
    const errors = [];
    if (!minLength) errors.push('At least 8 characters');
    if (!hasUppercase) errors.push('At least one uppercase letter');
    if (!hasNumber) errors.push('At least one number');
    if (!hasSpecialChar) errors.push('At least one special character');
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const errs = validatePassword(password);
    if (errs.length > 0) {
      setPasswordTouched(true);
      setPasswordError(errs.join(' • '));
      setError('Please fix the password requirements before registering.');
      return;
    }

    const payload = { name, email, password, role };
    if (role === 'admin') payload.adminCode = adminCode;

    const result = await signup(payload);
    if (!result.success) {
      if (role === 'admin' && result.message.startsWith('403')) {
        setError('Admin signup blocked: backend requires a valid admin code or admin-only route.');
      } else {
        setError(result.message);
      }
      return;
    }

    setTempUser({ email, role, ...result.data });
    setStep(2);
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!tempUser) {
      setError('Your registration session has expired. Please try again.');
      setStep(1);
      return;
    }

    const success = await verifyOtp(email, otp, tempUser);
    if (success) {
      switch (role) {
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
    } else {
      setError('Invalid OTP code. Please check the code from your email.');
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '4rem auto' }} className="animate-fade-in">
      <div className="glass-card" style={{ padding: '3rem' }}>
        <h1 style={{ marginBottom: '1rem', textAlign: 'center' }}>{step === 1 ? t('register_title') : t('security')}</h1>
        <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem', textAlign: 'center' }}>
          {step === 1
            ? t('register_sub')
            : `Enter the 6-digit code sent to ${email} to complete registration.`}
        </p>

        {error && (
          <div style={{ background: 'rgba(244, 67, 54, 0.1)', color: 'var(--error)', padding: '12px', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        {step === 1 ? (
          <>
            <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', marginBottom: '1rem', background: 'var(--surface-light)', padding: '6px', borderRadius: '12px' }}>
              <button 
                type="button"
                onClick={() => setRole('customer')}
                style={{ 
                  padding: '12px', 
                  borderRadius: '8px', 
                  background: role === 'customer' ? 'var(--primary)' : 'transparent',
                  color: role === 'customer' ? 'white' : 'var(--text-dim)',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  border: '1px solid var(--glass-border)'
                }}
              >
                <User size={16} /> {t('customer')}
              </button>
              <button 
                type="button"
                onClick={() => setRole('artisan')}
                style={{ 
                  padding: '12px', 
                  borderRadius: '8px', 
                  background: role === 'artisan' ? 'var(--primary)' : 'transparent',
                  color: role === 'artisan' ? 'white' : 'var(--text-dim)',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  border: '1px solid var(--glass-border)'
                }}
              >
                <Briefcase size={16} /> {t('artisan')}
              </button>
              <button 
                type="button"
                onClick={() => setRole('consultant')}
                style={{ 
                  padding: '12px', 
                  borderRadius: '8px', 
                  background: role === 'consultant' ? 'var(--primary)' : 'transparent',
                  color: role === 'consultant' ? 'white' : 'var(--text-dim)',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  border: '1px solid var(--glass-border)'
                }}
              >
                <ShieldCheck size={16} /> {t('consultant')}
              </button>
              <button 
                type="button"
                onClick={() => setRole('admin')}
                style={{ 
                  padding: '12px', 
                  borderRadius: '8px', 
                  background: role === 'admin' ? 'var(--primary)' : 'transparent',
                  color: role === 'admin' ? 'white' : 'var(--text-dim)',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  border: '1px solid var(--glass-border)'
                }}
              >
                <LayoutDashboard size={16} /> {t('admin')}
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input 
                  type="text" 
                  placeholder={t('full_name')} 
                  required 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', paddingLeft: '48px' }}
                />
              </div>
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
                   onChange={(e) => {
                     const value = e.target.value;
                     setPassword(value);
                     if (passwordTouched) {
                       const errs = validatePassword(value);
                       setPasswordError(errs.length > 0 ? errs.join(' • ') : '');
                     }
                   }}
                   onBlur={() => {
                     setPasswordTouched(true);
                     const errs = validatePassword(password);
                     setPasswordError(errs.length > 0 ? errs.join(' • ') : '');
                   }}
                   style={{ width: '100%', paddingLeft: '48px', borderColor: passwordTouched && passwordError ? 'var(--error)' : '' }}
                 />
               </div>
               {passwordTouched && passwordError && (
                 <div style={{ background: 'rgba(244, 67, 54, 0.1)', color: 'var(--error)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', lineHeight: '1.5' }}>
                   <strong style={{ marginRight: '0.5rem' }}>Password requirements:</strong>
                   {passwordError}
                 </div>
               )}
              {role === 'admin' && (
                <div style={{ position: 'relative' }}>
                  <LayoutDashboard size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                  <input
                    type="text"
                    placeholder="Admin access code"
                    required
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    style={{ width: '100%', paddingLeft: '48px' }}
                  />
                </div>
              )}
              <button type="submit" className="btn-primary" style={{ marginTop: '1.5rem' }}>
                {t('create_account')}
              </button>

              <p style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                {t('already_account')} <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>{t('login')}</Link>
              </p>
            </form>
          </>
        ) : (
          <form onSubmit={handleOtpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ position: 'relative' }}>
              <ShieldCheck size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input 
                type="text" 
                placeholder="Enter 6-digit OTP" 
                required 
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                style={{ width: '100%', paddingLeft: '48px', textAlign: 'center', fontSize: '1.25rem', letterSpacing: '0.5em' }}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
              Verify account
            </button>
            <button 
              type="button" 
              onClick={() => setStep(1)}
              style={{ background: 'transparent', color: 'var(--text-dim)', fontSize: '0.9rem', cursor: 'pointer' }}
            >
              Back to registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Signup;
