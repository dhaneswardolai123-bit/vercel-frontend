import React, { useState, useEffect } from 'react';
import { createMatch } from '../services/matchService';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../services/authService';

const CreateMatch = () => {
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [overs, setOvers] = useState(5);
  const [totalPlayers, setTotalPlayers] = useState(11);
  const [venue, setVenue] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!getCurrentUser()) {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const matchData = {
        teams: { teamA: { name: teamA }, teamB: { name: teamB } },
        totalOvers: Number(overs),
        totalPlayers: Number(totalPlayers),
        venue
      };
      await createMatch(matchData);
      navigate('/');
    } catch (err) {
      console.error('Failed to create match:', err);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '500px', margin: '2rem auto' }}>
      <h2>Start New Match</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Team A Name</label>
          <input 
            type="text" 
            value={teamA} 
            onChange={(e) => setTeamA(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: '#0f172a', border: '1px solid #334155', color: 'white' }}
            required
          />
        </div>
        <div>
          <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Team B Name</label>
          <input 
            type="text" 
            value={teamB} 
            onChange={(e) => setTeamB(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: '#0f172a', border: '1px solid #334155', color: 'white' }}
            required
          />
        </div>
        <div>
          <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Overs</label>
          <input 
            type="number" 
            value={overs} 
            onChange={(e) => setOvers(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: '#0f172a', border: '1px solid #334155', color: 'white' }}
            min="1"
            required
          />
        </div>
        <div>
          <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Players per Team</label>
          <input 
            type="number" 
            value={totalPlayers} 
            onChange={(e) => setTotalPlayers(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: '#0f172a', border: '1px solid #334155', color: 'white' }}
            min="2"
            max="16"
            required
          />
        </div>
        <div>
          <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Venue</label>
          <input 
            type="text" 
            value={venue} 
            onChange={(e) => setVenue(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: '#0f172a', border: '1px solid #334155', color: 'white' }}
          />
        </div>
        <button 
          type="submit" 
          style={{ padding: '1rem', borderRadius: '0.5rem', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', marginTop: '1rem' }}
        >
          Create Match
        </button>
      </form>
    </div>
  );
};

export default CreateMatch;
