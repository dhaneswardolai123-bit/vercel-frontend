import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getMatches, deleteMatch } from '../services/matchService';
import { getCurrentUser } from '../services/authService';
import { Trash2 } from 'lucide-react';

const Home = () => {
  const [matches, setMatches] = useState([]);
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const data = await getMatches();
        setMatches(data);
      } catch (err) {
        console.error('Error fetching matches:', err);
      }
    };
    fetchMatches();
  }, []);
  
  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this match?')) {
      try {
        await deleteMatch(id);
        setMatches(matches.filter(m => m._id !== id));
      } catch (err) {
        console.error('Error deleting match:', err);
        const errorMsg = err.response?.data?.message || err.message;
        alert(`Failed to delete match: ${errorMsg}`);
      }
    }
  };

  const liveMatches = matches.filter(m => m.status === 'live');
  const completedMatches = matches.filter(m => m.status !== 'live');

  const MatchCard = ({ match }) => (
    <div key={match._id} className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            backgroundColor: match.status === 'live' ? '#ef4444' : '#10b981',
            boxShadow: match.status === 'live' ? '0 0-8px #ef4444' : 'none'
          }}></span>
          <span style={{ 
            fontSize: '0.8rem', 
            color: match.status === 'live' ? '#fca5a5' : '#6ee7b7', 
            fontWeight: '700', 
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            {match.status}
          </span>
        </div>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: '500' }}>{match.venue}</span>
      </div>
      
      <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{match.teams.teamA.name}</h3>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {match.teams.teamA.score} <span style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>/ {match.teams.teamA.wickets}</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>({match.teams.teamA.overs} ov)</div>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, transparent, var(--glass-border), transparent)' }}></div>
          <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-muted)' }}>VS</span>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, transparent, var(--glass-border), transparent)' }}></div>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{match.teams.teamB.name}</h3>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {match.teams.teamB.score} <span style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>/ {match.teams.teamB.wickets}</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>({match.teams.teamB.overs} ov)</div>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
        <button 
          onClick={() => navigate(`/score/${match._id}`)}
          className="btn"
          style={{ flex: 1, background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'white', padding: '0.875rem' }}
        >
          {match.status === 'live' ? 'Scoring View' : 'View History'}
        </button>
        {(() => {
          if (!user) return null;
          const creatorId = match.createdBy?._id || match.createdBy;
          const clientUserId = user.user?.id || user.user?._id;
          if (!creatorId || creatorId === clientUserId) {
            return (
              <button 
                onClick={(e) => handleDelete(match._id, e)}
                className="btn"
                style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', width: '3.5rem' }}
              >
                <Trash2 size={20} />
              </button>
            );
          }
          return null;
        })()}
      </div>
    </div>
  );

  return (
    <div className="home-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>Gully Criket</h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time updates & match history</p>
        </div>
        {!user && (
          <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none', padding: '1rem 2rem' }}>
            Start Your Match
          </Link>
        )}
      </div>

      {liveMatches.length > 0 && (
        <section style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '10px', height: '10px', background: '#ef4444', borderRadius: '50%', display: 'inline-block' }}></span>
            Live Matches
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem' }}>
            {liveMatches.map(match => <MatchCard key={match._id} match={match} />)}
          </div>
        </section>
      )}

      <section>
        <h2 style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Match History</h2>
        {completedMatches.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--glass-border)', background: 'transparent' }}>
            <p style={{ color: 'var(--text-muted)' }}>No completed matches yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem' }}>
            {completedMatches.map(match => <MatchCard key={match._id} match={match} />)}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
