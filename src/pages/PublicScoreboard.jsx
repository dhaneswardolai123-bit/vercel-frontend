import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMatchById } from '../services/matchService';
import { Trophy, Clock, ArrowLeft } from 'lucide-react';

const getWinnerInfo = (m) => {
  if (!m) return null;
  const teamA = m.teams.teamA;
  const teamB = m.teams.teamB;
  if (teamA.score > teamB.score) {
    return {
      winner: teamA.name,
      message: `${teamA.name} won by ${teamA.score - teamB.score} runs`
    };
  } else if (teamB.score > teamA.score) {
    const wicketsRem = (m.totalPlayers || 11) - teamB.wickets;
    return {
      winner: teamB.name,
      message: `${teamB.name} won by ${wicketsRem} wickets`
    };
  } else {
    return {
      winner: 'Tie',
      message: `Match Tied! Both teams scored ${teamA.score} runs.`
    };
  }
};

const PublicScoreboard = () => {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMatch = async () => {
      try {
        const data = await getMatchById(id);
        setMatch(data);
      } catch (err) {
        console.error('Error fetching match:', err);
      }
    };
    fetchMatch();
    const interval = setInterval(fetchMatch, 10000);
    return () => clearInterval(interval);
  }, [id]);

  if (!match) return <div className="container" style={{ textAlign: 'center', padding: '5rem' }}>Loading live score...</div>;

  const currentTeam = match.teams[match.currentInnings];
  const bowlingTeam = match.currentInnings === 'teamA' ? match.teams['teamB'] : match.teams['teamA'];
  
  const totalOversPlayed = currentTeam.overs;
  const runRate = totalOversPlayed > 0 ? (currentTeam.score / totalOversPlayed).toFixed(2) : '0.00';

  const target = match.currentInnings === 'teamB' ? bowlingTeam.score + 1 : null;
  const runsNeeded = target ? target - currentTeam.score : null;
  
  const ballsPlayedLastOver = (currentTeam.overs % 1) * 10;
  const totalBallsPlayed = Math.floor(currentTeam.overs) * 6 + Math.round(ballsPlayedLastOver);
  const totalBallsPossible = match.totalOvers * 6;
  const ballsRemaining = totalBallsPossible - totalBallsPlayed;

  const overSummary = [];
  const inningHistory = (match.history || []).filter(h => h.innings === match.currentInnings);
  let currentOverBalls = [];
  let legalBallsCount = 0;
  let overNum = 1;

  inningHistory.forEach((ball) => {
    currentOverBalls.push(ball);
    if (ball.extraType === 'none') {
      legalBallsCount++;
    }
    if (legalBallsCount === 6) {
      overSummary.push({
        over: overNum,
        balls: [...currentOverBalls],
        total: currentOverBalls.reduce((acc, b) => acc + b.runs, 0)
      });
      currentOverBalls = [];
      legalBallsCount = 0;
      overNum++;
    }
  });

  if (currentOverBalls.length > 0) {
    overSummary.push({
      over: overNum,
      balls: [...currentOverBalls],
      total: currentOverBalls.reduce((acc, b) => acc + b.runs, 0)
    });
  }

  const renderBall = (ball, idx) => {
    const isWicket = ball.isWicket;
    const isExtra = ball.extraType !== 'none';
    let display = ball.runs;
    
    if (isWicket) {
      if (ball.extraType === 'NB') display = `W+${ball.runs}nb`;
      else if (ball.extraType === 'WD') display = `W+${ball.runs}wd`;
      else display = 'W';
    } else {
      if (ball.extraType === 'NB') display = ball.runs + 'nb';
      if (ball.extraType === 'WD') display = ball.runs + 'wd';
    }

    const isComplexDisplay = isWicket && isExtra;

    return (
      <div 
        key={idx} 
        style={{ 
          width: '28px', 
          height: '28px', 
          borderRadius: '50%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          background: isWicket ? 'rgba(239, 68, 68, 0.2)' : isExtra ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.1)',
          border: `1px solid ${isWicket ? '#ef4444' : isExtra ? '#f59e0b' : 'var(--glass-border)'}`,
          fontSize: isComplexDisplay ? '0.5rem' : '0.7rem',
          fontWeight: '700',
          color: isWicket ? '#ef4444' : isExtra ? '#f59e0b' : 'white',
          flexShrink: 0
        }}
      >
        {display}
      </div>
    );
  };

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowLeft size={18} /> Exit Scoreboard
        </button>
      </div>

      {match.status === 'completed' && (() => {
        const winInfo = getWinnerInfo(match);
        return (
          <div style={{ 
            background: 'var(--primary-gradient)', 
            color: 'white', 
            padding: '2rem', 
            borderRadius: '1rem', 
            textAlign: 'center', 
            marginBottom: '2rem',
            boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.4)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <Trophy size={48} style={{ margin: '0 auto 1rem auto', display: 'block', color: '#fbbf24' }} />
            <h2 style={{ fontSize: '1.75rem', fontWeight: '900', marginBottom: '0.5rem', letterSpacing: '-0.025em' }}>
              {winInfo.winner === 'Tie' ? 'Match Tied!' : `${winInfo.winner} Won!`}
            </h2>
            <p style={{ fontSize: '1.1rem', fontWeight: '600', opacity: 0.9 }}>
              {winInfo.message}
            </p>
          </div>
        );
      })()}

      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', padding: '0.5rem 1.25rem', borderRadius: '2rem', marginBottom: '1.5rem', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
          <span style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            backgroundColor: match.status === 'live' ? '#ef4444' : '#10b981',
            boxShadow: match.status === 'live' ? '0 0 10px #ef4444' : 'none'
          }}></span>
          <span style={{ color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {match.status === 'live' ? 'Live Match' : 'Match Finished'}
          </span>
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem' }}>{match.teams.teamA.name} <span style={{ color: 'var(--text-muted)', fontSize: '1.5rem' }}>vs</span> {match.teams.teamB.name}</h1>
        <div style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>{match.venue}</div>
      </div>

      <div className="card" style={{ textAlign: 'center', marginBottom: '2rem', padding: '3rem 1.5rem' }}>
        <div style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '1.5rem', fontWeight: '500' }}>
          {currentTeam.name} is batting (Innings {match.currentInnings === 'teamA' ? '1' : '2'})
        </div>
        
        {target && (
          <div style={{ color: 'var(--accent)', fontWeight: 'bold', marginBottom: '1rem', fontSize: '1.5rem' }}>
            Target: {target}
          </div>
        )}

        <div style={{ fontSize: '5.5rem', fontWeight: '900', margin: '1rem 0', color: 'white', letterSpacing: '-0.05em', lineHeight: 1 }}>
          {currentTeam.score} <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '3.5rem' }}>/ {currentTeam.wickets}</span>
        </div>

        {target && match.status === 'live' && (
          <div style={{ fontSize: '1.75rem', marginBottom: '2rem', color: 'var(--text-main)', fontWeight: '700' }}>
            Need {runsNeeded} runs from {ballsRemaining} balls
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '4rem', marginTop: '2rem' }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Overs</div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>{currentTeam.overs} <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>/ {match.totalOvers}</span></div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Run Rate</div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>{runRate}</div>
          </div>
        </div>
      </div>

      {overSummary.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem', color: 'var(--text-muted)', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Overs Summary</h3>
          <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }} className="hide-scrollbar">
            {overSummary.map(over => (
              <div key={over.over} style={{ minWidth: '160px', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '1rem', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>Over {over.over}</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--accent)' }}>{over.total} R</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', padding: '0.1rem 0' }} className="hide-scrollbar">
                  {over.balls.map((ball, idx) => renderBall(ball, idx))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
        <Clock size={16} /> Auto-refreshing every 10 seconds
      </div>
    </div>
  );
};

export default PublicScoreboard;
