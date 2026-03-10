import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BuildingIcon } from 'lucide-react';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', account_number: '', pin: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await register(formData.username, formData.password, formData.account_number, formData.pin);
      } else {
        await login(formData.username, formData.password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center" style={{ minHeight: '100vh' }}>
      <div className="card w-full animate-fade-in" style={{ maxWidth: '450px' }}>
        <div className="flex flex-col items-center mb-6">
          <div style={{ backgroundColor: 'var(--primary-color)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
            <BuildingIcon size={32} color="white" />
          </div>
          <h2 className="text-2xl font-bold">Nexus Banking</h2>
          <p className="text-muted text-sm text-center mt-2">
            Secure, Modern, Reliable. Welcome to the future of banking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-sm text-muted mb-2 inline-block">Username</label>
            <input 
              type="text" 
              name="username" 
              value={formData.username} 
              onChange={handleChange} 
              placeholder="johndoe" 
              required 
            />
          </div>

          <div>
            <label className="text-sm text-muted mb-2 inline-block">Password</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              placeholder="••••••••" 
              required 
            />
          </div>

          {isRegister && (
            <div className="animate-fade-in">
              <label className="text-sm text-muted mb-2 inline-block">Account Number</label>
              <input 
                type="text" 
                name="account_number" 
                value={formData.account_number} 
                onChange={handleChange} 
                placeholder="10 digit number" 
                maxLength="12"
                required 
              />
              
              <label className="text-sm text-muted mb-2 mt-4 inline-block">4-Digit ATM PIN</label>
              <input 
                type="password" 
                name="pin" 
                value={formData.pin} 
                onChange={handleChange} 
                placeholder="1234" 
                maxLength="4"
                pattern="\\d{4}" 
                title="4 digit numeric PIN"
                required 
              />
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary mt-4 w-full" disabled={loading}>
            {loading ? 'Processing...' : (isRegister ? 'Open Account' : 'Sign In')}
          </button>
        </form>

        <div className="text-center mt-6 text-sm">
          <span className="text-muted">
            {isRegister ? "Already have an account? " : "New to Nexus Banking? "}
          </span>
          <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(!isRegister); setError(''); }} className="font-bold">
            {isRegister ? 'Log in here' : 'Open an account'}
          </a>
        </div>
      </div>
    </div>
  );
};

export default Login;
