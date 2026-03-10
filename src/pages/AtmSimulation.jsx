import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { LogOut, ArrowLeft, ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';

const AtmSimulation = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // States: 'login', 'menu', 'withdraw', 'deposit', 'balance'
  const [atmState, setAtmState] = useState('login');
  const [pin, setPin] = useState('');
  const [amount, setAmount] = useState('');
  const [atmMessage, setAtmMessage] = useState('');
  const [atmBalance, setAtmBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if ATM session exists
    const token = localStorage.getItem('atm_token');
    if (token) setAtmState('menu');
  }, []);

  const clearMessage = () => setAtmMessage('');

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearMessage();
    try {
      const res = await api.post('/atm/verify-pin', { account_number: user.accountNumber, pin });
      localStorage.setItem('atm_token', res.data.token);
      setAtmState('menu');
      setPin('');
    } catch (err) {
      setAtmMessage(err.response?.data?.error || 'Invalid PIN');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (amt) => {
    setLoading(true);
    clearMessage();
    try {
      const res = await api.post('/atm/withdraw', { amount: amt });
      setAtmBalance(res.data.balance);
      setAtmMessage(res.data.message);
      setAtmState('balance');
    } catch (err) {
      setAtmMessage(err.response?.data?.error || 'Transaction failed');
    } finally {
      setLoading(false);
      setAmount('');
    }
  };

  const handleDeposit = async () => {
    if (!amount || amount <= 0) return setAtmMessage('Invalid amount entered');
    setLoading(true);
    clearMessage();
    try {
      const res = await api.post('/atm/deposit', { amount: Number(amount) });
      setAtmBalance(res.data.balance);
      setAtmMessage(res.data.message);
      setAtmState('balance');
    } catch (err) {
      setAtmMessage('Transaction failed');
    } finally {
      setLoading(false);
      setAmount('');
    }
  };

  const handleBalance = async () => {
    setLoading(true);
    clearMessage();
    try {
      const res = await api.get('/accounts/balance', { headers: { 'x-auth-token': localStorage.getItem('token') }});
      setAtmBalance(res.data.balance);
      setAtmState('balance');
    } catch (err) {
      setAtmMessage('Could not fetch balance');
    } finally {
      setLoading(false);
    }
  };

  const exitAtm = () => {
    localStorage.removeItem('atm_token');
    navigate('/dashboard');
  };

  // Numpad logic
  const handleNumpad = (num) => {
    if (atmState === 'login') {
      if (pin.length < 4) setPin(prev => prev + num);
    } else if (atmState === 'withdraw' || atmState === 'deposit') {
      setAmount(prev => prev + num);
    }
  };

  const clearInput = () => {
    if (atmState === 'login') setPin('');
    else setAmount('');
  };

  return (
    <div className="container flex items-center justify-center" style={{ minHeight: '100vh', backgroundColor: '#000' }}>
      
      {/* Physical Machine Wrapper */}
      <div 
        style={{ 
          width: '100%', maxWidth: '600px', 
          backgroundColor: '#1E293B', padding: '2rem', borderRadius: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(0,0,0,0.5)',
          border: '4px solid #334155'
        }}
      >
        <div className="flex justify-between items-center mb-4">
          <div className="text-xl font-bold" style={{ color: '#94A3B8' }}>NEXUS ATM</div>
          <button onClick={exitAtm} className="btn-secondary text-sm flex items-center gap-1" style={{ padding: '0.25rem 0.75rem', borderColor: '#475569' }}>
            <LogOut size={14} /> Exit
          </button>
        </div>

        {/* ATM Screen */}
        <div 
          className="animate-fade-in"
          style={{ 
            backgroundColor: '#0F172A', 
            height: '350px', 
            borderRadius: '12px', 
            border: '2px solid #000',
            boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Scanline effect */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
            backgroundSize: '100% 4px, 3px 100%', pointerEvents: 'none', zIndex: 10
          }}></div>

          <div style={{ position: 'relative', zIndex: 20, height: '100%', display: 'flex', flexDirection: 'column' }}>
            
            {/* ATM States */}
            {atmState === 'login' && (
              <div className="text-center my-auto">
                <h2 className="text-2xl mb-4 font-bold" style={{ color: 'var(--primary-color)' }}>PLEASE ENTER PIN</h2>
                <div className="flex justify-center gap-2 mb-6">
                  {[0,1,2,3].map(i => (
                    <div key={i} style={{ 
                      width: '20px', height: '20px', borderRadius: '50%', 
                      backgroundColor: pin.length > i ? 'var(--primary-color)' : '#334155' 
                    }}></div>
                  ))}
                </div>
                {atmMessage && <p className="text-danger mt-4 font-bold">{atmMessage}</p>}
                {loading && <p className="text-muted mt-4">Verifying...</p>}
              </div>
            )}

            {atmState === 'menu' && (
              <div className="flex flex-col h-full justify-between">
                <div className="text-center mt-2">
                  <h2 className="text-xl font-bold" style={{ color: 'var(--primary-color)' }}>SELECT TRANSACTION</h2>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <button onClick={() => setAtmState('withdraw')} className="btn-secondary text-left flex justify-between items-center" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)' }}>
                    Fast Cash <ArrowUpRight size={18} color="var(--primary-color)"/>
                  </button>
                  <button onClick={() => setAtmState('deposit')} className="btn-secondary text-right flex justify-between items-center" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                    <ArrowDownRight size={18} color="var(--success-color)"/> Deposit
                  </button>
                  <button onClick={handleBalance} className="btn-secondary text-left flex justify-between items-center">
                    Balance <Info size={18} />
                  </button>
                  <button onClick={() => setAtmState('login')} className="btn-secondary text-right flex justify-between items-center">
                    <ArrowLeft size={18} /> Cancel
                  </button>
                </div>
              </div>
            )}

            {atmState === 'withdraw' && (
              <div className="flex flex-col h-full justify-between">
                <h2 className="text-xl font-bold text-center" style={{ color: 'var(--primary-color)' }}>SELECT AMOUNT</h2>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => handleWithdraw(20)} className="btn-secondary text-left">$20</button>
                  <button onClick={() => handleWithdraw(40)} className="btn-secondary text-right">$40</button>
                  <button onClick={() => handleWithdraw(100)} className="btn-secondary text-left">$100</button>
                  <button onClick={() => handleWithdraw(200)} className="btn-secondary text-right">$200</button>
                </div>
                <div className="mt-4 flex gap-2">
                  <input type="text" value={amount} readOnly placeholder="Other Amount" style={{ backgroundColor: '#0F172A', borderColor: '#334155', textAlign: 'center' }} />
                  <button onClick={() => handleWithdraw(Number(amount))} className="btn-primary" disabled={loading || !amount}>GO</button>
                </div>
                <button onClick={() => {setAtmState('menu'); setAmount('');}} className="btn-secondary mt-4 w-full">Back to Menu</button>
                {atmMessage && <p className="text-danger text-center mt-2 font-bold">{atmMessage}</p>}
              </div>
            )}

            {atmState === 'deposit' && (
              <div className="flex flex-col h-full justify-center items-center text-center">
                <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--success-color)' }}>INSERT CASH</h2>
                <input 
                  type="text" 
                  value={amount} 
                  readOnly 
                  placeholder="$0.00" 
                  className="text-center text-2xl mb-4 font-bold"
                  style={{ backgroundColor: '#0F172A', borderColor: '#334155', padding: '1rem', width: '80%' }} 
                />
                <div className="flex gap-4 w-full px-4">
                  <button onClick={() => {setAtmState('menu'); setAmount('');}} className="btn-secondary w-full">Cancel</button>
                  <button onClick={handleDeposit} className="btn-primary w-full" style={{ backgroundColor: 'var(--success-color)' }} disabled={loading || !amount}>Deposit</button>
                </div>
                {atmMessage && <p className="text-danger mt-4 font-bold">{atmMessage}</p>}
              </div>
            )}

            {atmState === 'balance' && (
              <div className="flex flex-col h-full justify-center items-center text-center">
                <h2 className="text-xl font-bold mb-2">TRANSACTION COMPLETE</h2>
                <p className="text-muted mb-4">{atmMessage}</p>
                <div className="card w-full mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid #334155' }}>
                  <p className="text-sm text-muted">Current Balance</p>
                  <h1 className="text-3xl font-bold">${Number(atmBalance).toFixed(2)}</h1>
                </div>
                <button onClick={() => {setAtmState('menu'); clearMessage();}} className="btn-primary w-full">Return to Menu</button>
              </div>
            )}
            
          </div>
        </div>

        {/* Physical Numpad */}
        <div className="mt-6">
          <div className="grid grid-cols-3 gap-2 mx-auto" style={{ maxWidth: '280px' }}>
            {[1,2,3,4,5,6,7,8,9].map(num => (
              <button 
                key={num} 
                onClick={() => handleNumpad(num.toString())}
                className="btn-secondary font-bold text-xl" 
                style={{ height: '60px', borderRadius: '8px', backgroundColor: '#1E293B', borderColor: '#0F172A', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
              >
                {num}
              </button>
            ))}
            <button 
              onClick={clearInput}
              className="btn-secondary font-bold" 
              style={{ color: '#EF4444', height: '60px', borderRadius: '8px', backgroundColor: '#1E293B', borderColor: '#0F172A', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
            >
              CLEAR
            </button>
            <button 
              onClick={() => handleNumpad('0')}
              className="btn-secondary font-bold text-xl" 
              style={{ height: '60px', borderRadius: '8px', backgroundColor: '#1E293B', borderColor: '#0F172A', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
            >
              0
            </button>
            <button 
              onClick={atmState === 'login' ? handlePinSubmit : undefined}
              className="btn-secondary font-bold" 
              style={{ color: '#10B981', height: '60px', borderRadius: '8px', backgroundColor: '#1E293B', borderColor: '#0F172A', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}
            >
              ENTER
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AtmSimulation;
