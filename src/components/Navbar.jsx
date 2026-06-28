import React from 'react';
import { Trophy, Home, PlusCircle, LogOut, LogIn } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../services/authService';

const Navbar = () => {
  const user = getCurrentUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav>
      <div className="container nav-content">
        <Link to="/" className="logo">CriketScorer</Link>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }} className="nav-links">
          <Link to="/" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500' }}>
            <Home size={18} /> <span className="nav-text">Home</span>
          </Link>
          {user && (
            <Link to="/create" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500' }}>
              <PlusCircle size={18} /> <span className="nav-text">New Match</span>
            </Link>
          )}
          {user ? (
            <button 
              onClick={handleLogout}
              style={{ background: 'rgba(255, 255, 255, 0.1)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', padding: '0.5rem 1rem', borderRadius: '0.5rem' }}
            >
              <LogOut size={18} /> <span className="nav-text">Logout</span>
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', textDecoration: 'none' }}>
              <LogIn size={18} /> Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
