import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMatchById, updateMatch, undoLastBall } from '../services/matchService';
import { getCurrentUser } from '../services/authService';
import { RotateCcw, Share2, ArrowLeft, Trophy, ChevronDown, ChevronUp } from 'lucide-react';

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

const ScoringView = () => {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [selectedExtra, setSelectedExtra] = useState('none');
  const navigate = useNavigate();
  const user = getCurrentUser();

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
  }, [id]);

  const updateScore = async (runs, isWicket = false) => {
    if (!user) return;
    try {
      const response = await updateMatch(id, { runs, isWicket, extraType: selectedExtra });
      setMatch(response.data || response); 
      setSelectedExtra('none'); // Reset extra after scoring
    } catch (err) {
      console.error('Error updating score:', err);
    }
  };

  const handleUndo = async () => {
    if (!user) return;
    try {
      const response = await undoLastBall(id);
      setMatch(response.data || response);
    } catch (err) {
      console.error('Error undoing ball:', err);
    }
  };

  const handleFinishInnings = async () => {
    if (!user) return;
    try {
      let updates = {};
      if (match.currentInnings === 'teamA') {
        updates = { currentInnings: 'teamB' };
      } else {
        updates = { status: 'completed' };
      }
      const response = await updateMatch(id, updates);
      setMatch(response.data || response);
      if (updates.status === 'completed') {
        alert('Match Finished!');
        navigate('/');
      }
    } catch (err) {
      console.error('Error finishing innings:', err);
    }
  };

  const copyShareLink = () => {
    const url = `${window.location.origin}/public/${id}`;
    navigator.clipboard.writeText(url);
    alert('Share link copied to clipboard!');
  };

  if (!match) return <div className="container" style={{ textAlign: 'center', padding: '5rem' }}>Loading Match Details...</div>;

  const battingTeam = match.teams[match.currentInnings];
  const bowlingTeam = match.currentInnings === 'teamA' ? match.teams['teamB'] : match.teams['teamA'];
  
  const totalOversPlayed = battingTeam.overs;
  const runRate = totalOversPlayed > 0 ? (battingTeam.score / totalOversPlayed).toFixed(2) : '0.00';

  const target = match.currentInnings === 'teamB' ? bowlingTeam.score + 1 : null;
  const runsNeeded = target ? target - battingTeam.score : null;
  
  const ballsPlayedLastOver = (battingTeam.overs * 10) % 10;
  const totalBallsPlayed = Math.floor(battingTeam.overs) * 6 + Math.round(ballsPlayedLastOver);
  const totalBallsPossible = match.totalOvers * 6;
  const ballsRemaining = totalBallsPossible - totalBallsPlayed;

  // Improved Over Summary Logic
  const inningHistory = (match.history || []).filter(h => h.innings === match.currentInnings);
  const groupedOvers = [];
  let currentOverBalls = [];
  let legalBallsCount = 0;
  let overNum = 1;

  inningHistory.forEach((ball) => {
    currentOverBalls.push(ball);
    if (ball.extraType === 'none') {
      legalBallsCount++;
    }
    if (legalBallsCount === 6) {
      groupedOvers.push({
        over: overNum,
        balls: [...currentOverBalls],
        total: currentOverBalls.reduce((acc, b) => acc + b.runs, 0)
      });
      currentOverBalls = [];
      legalBallsCount = 0;
      overNum++;
    }
  });

  // Add the current in-progress over
  if (currentOverBalls.length > 0) {
    groupedOvers.push({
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
          width: '32px', 
          height: '32px', 
          borderRadius: '50%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          background: isWicket ? 'rgba(239, 68, 68, 0.2)' : isExtra ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.1)',
          border: `1px solid ${isWicket ? '#ef4444' : isExtra ? '#f59e0b' : 'var(--glass-border)'}`,
          fontSize: isComplexDisplay ? '0.55rem' : '0.75rem',
          fontWeight: '700',
          color: isWicket ? '#ef4444' : isExtra ? '#f59e0b' : 'white'
        }}
      >
        {display}
      </div>
    );
  };

  const maxWickets = (match.totalPlayers || 11) - 1;
  const isInningsCompleted = battingTeam.overs >= match.totalOvers || battingTeam.wickets >= maxWickets;

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowLeft size={18} /> Back
        </button>
        <button onClick={copyShareLink} className="btn" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
          <Share2 size={16} /> Share Link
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

      <div className="card" style={{ textAlign: 'center', marginBottom: '2rem', padding: '2rem 1.5rem' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
          <Trophy size={32} style={{ color: 'var(--secondary-gradient)' }} />
        </div>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{match.teams.teamA.name} <span style={{ color: 'var(--text-muted)' }}>VS</span> {match.teams.teamB.name}</h2>
        
        {target && (
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', fontWeight: '800', display: 'inline-block', padding: '0.4rem 1.2rem', borderRadius: '1rem', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
            Target: {target}
          </div>
        )}

        <div style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{battingTeam.name} are batting</div>
        <div style={{ fontSize: '3.5rem', fontWeight: '900', margin: '0.2rem 0', letterSpacing: '-0.05em' }}>
          {battingTeam.score} <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '2rem' }}>/ {battingTeam.wickets}</span>
        </div>

        {target && (
          <div style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: '600' }}>
            Need {runsNeeded} runs from {ballsRemaining} balls
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '0.5rem' }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Overs</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700' }}>{battingTeam.overs} / {match.totalOvers}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Run Rate</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700' }}>{runRate}</div>
          </div>
        </div>
      </div>

      {groupedOvers.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Over Summary</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            {groupedOvers.map((over) => (
              <div key={over.over} style={{ flex: '1 1 100%', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '1rem', border: '1px solid var(--glass-border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)' }}>Over {over.over}</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--accent)' }}>{over.total} Runs</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', padding: '0.25rem 0', overflowX: 'auto' }} className="hide-scrollbar">
                  {over.balls.map((ball, idx) => renderBall(ball, idx))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {user && match.status !== 'completed' ? (
        <div style={{ sticky: 'bottom', padding: '1rem 0' }}>
          {!isInningsCompleted ? (
            <>
              {/* Extra Types Selection */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <button 
                  onClick={() => setSelectedExtra(selectedExtra === 'NB' ? 'none' : 'NB')}
                  className="btn"
                  style={{ 
                    flex: 1, 
                    padding: '0.75rem', 
                    background: selectedExtra === 'NB' ? 'var(--secondary-gradient)' : 'rgba(255,255,255,0.05)', 
                    border: selectedExtra === 'NB' ? '1px solid transparent' : '1px solid var(--glass-border)', 
                    color: 'white', 
                    fontWeight: '700',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {selectedExtra === 'NB' ? '✓ NO BALL' : 'NO BALL'}
                </button>
                <button 
                  onClick={() => setSelectedExtra(selectedExtra === 'WD' ? 'none' : 'WD')}
                  className="btn"
                  style={{ 
                    flex: 1, 
                    padding: '0.75rem', 
                    background: selectedExtra === 'WD' ? 'var(--secondary-gradient)' : 'rgba(255,255,255,0.05)', 
                    border: selectedExtra === 'WD' ? '1px solid transparent' : '1px solid var(--glass-border)', 
                    color: 'white', 
                    fontWeight: '700',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {selectedExtra === 'WD' ? '✓ WIDE' : 'WIDE'}
                </button>
              </div>

              {selectedExtra !== 'none' && (
                <div style={{ 
                  background: 'rgba(245, 158, 11, 0.1)', 
                  color: '#f59e0b', 
                  padding: '0.5rem', 
                  borderRadius: '0.5rem', 
                  marginBottom: '1rem', 
                  fontSize: '0.8rem', 
                  textAlign: 'center',
                  fontWeight: '600',
                  border: '1px solid rgba(245, 158, 11, 0.2)'
                }}>
                  Now select runs scored from this {selectedExtra === 'NB' ? 'No Ball' : 'Wide'}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                {[0, 1, 2, 3, 4, 6].map(run => (
                  <button 
                    key={run}
                    onClick={() => updateScore(run)}
                    className="btn"
                    style={{ padding: '1.25rem', fontSize: '1.5rem', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
                  >
                    {run}
                  </button>
                ))}
                <button 
                  onClick={() => updateScore(0, true)}
                  className="btn"
                  style={{ padding: '1.25rem', fontSize: '1rem', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', fontWeight: '800' }}
                >
                  OUT
                </button>
                <button 
                  onClick={handleUndo}
                  className="btn"
                  style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}
                >
                  <RotateCcw size={20} />
                </button>
              </div>
            </>
          ) : (
            <div style={{ 
              background: 'rgba(16, 185, 129, 0.1)', 
              color: '#10b981', 
              padding: '1.5rem', 
              borderRadius: '0.75rem', 
              marginBottom: '1.5rem', 
              textAlign: 'center',
              fontWeight: '700',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              fontSize: '1.1rem'
            }}>
              {battingTeam.overs >= match.totalOvers 
                ? `Innings Completed: Overs limit (${match.totalOvers} ov) reached` 
                : `Innings Completed: All Out (${battingTeam.wickets} wickets)`}
              <div style={{ fontWeight: '400', fontSize: '0.875rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                Please proceed to start the second innings or finish the match using the button below. You can still undo the last ball if needed.
              </div>
              <button 
                onClick={handleUndo}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', margin: '1rem auto 0 auto', padding: '0.5rem 1.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
              >
                <RotateCcw size={16} /> Undo Last Ball
              </button>
            </div>
          )}

          <div style={{ marginTop: '1.5rem' }}>
            <button 
              onClick={handleFinishInnings}
              className="btn btn-primary"
              style={{ width: '100%', padding: '1rem' }}
            >
              {match.currentInnings === 'teamA' ? 'Start Second Innings' : 'Finish Match'}
            </button>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', border: '1px dashed var(--glass-border)', background: 'transparent' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            {match.status === 'completed'
              ? 'This match has been completed. View history above.'
              : 'Sign in to record scores for this match'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ScoringView;

