import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { ArrowUpRight, ArrowDownRight, CreditCard, LogOut, MonitorSmartphone } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [balRes, txRes] = await Promise.all([
          api.get('/accounts/balance'),
          api.get('/accounts/transactions')
        ]);
        setBalance(balRes.data.balance);
        setTransactions(txRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderTransactionIcon = (type) => {
    if (type === 'deposit') return <ArrowDownRight color="var(--success-color)" size={20} />;
    if (type === 'withdrawal') return <ArrowUpRight color="var(--danger-color)" size={20} />;
    return <ArrowUpRight color="var(--primary-color)" size={20} />;
  };

  if (loading) return <div className="container flex items-center justify-center" style={{ minHeight: '100vh' }}>Loading...</div>;

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
      <header className="flex items-center justify-between mb-6 card p-4">
        <div className="flex items-center gap-4">
          <div style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', padding: '0.75rem', borderRadius: '50%' }}>
            <span className="text-xl font-bold" style={{ color: 'var(--primary-color)' }}>
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-bold">Welcome back, {user?.username}</h2>
            <p className="text-sm text-muted">Account: {user?.accountNumber}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
          <LogOut size={16} /> Logout
        </button>
      </header>

      <div className="grid gap-6 md:grid-cols-1" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)' }}>
        <div className="flex flex-col gap-6">
          {/* Balance Card */}
          <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-hover) 100%)', color: 'white' }}>
            <p className="text-sm mb-2" style={{ color: 'rgba(255,255,255,0.8)' }}>Available Balance</p>
            <h1 className="text-4xl font-bold mb-4">${Number(balance).toFixed(2)}</h1>
            <div className="flex items-center gap-2 mb-6" style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>
              <CreditCard size={16} /> Nexus Checking
            </div>
            
            <button 
              onClick={() => navigate('/atm')} 
              className="btn-secondary w-full" 
              style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', border: 'none', display: 'flex', gap: '8px' }}
            >
              <MonitorSmartphone size={18} /> Launch ATM Simulator
            </button>
          </div>
        </div>

        {/* Transactions List */}
        <div className="card">
          <h3 className="text-xl font-bold mb-6">Recent Transactions</h3>
          {transactions.length === 0 ? (
            <p className="text-muted">No transactions found.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {transactions.map(tx => (
                <div key={tx.id} className="flex justify-between items-center" style={{ padding: '0.75rem', backgroundColor: 'rgba(15, 23, 42, 0.4)', borderRadius: '0.5rem' }}>
                  <div className="flex items-center gap-4">
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '50%' }}>
                      {renderTransactionIcon(tx.type)}
                    </div>
                    <div>
                      <p className="font-bold" style={{ textTransform: 'capitalize' }}>{tx.type}</p>
                      <p className="text-xs text-muted">
                        {new Date(tx.timestamp).toLocaleString(undefined, {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className={`font-bold ${tx.type === 'deposit' ? 'text-success' : ''}`}>
                    {tx.type === 'deposit' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
