import { useState, useEffect } from 'react';

const EXERCISES = [
  { id: 1, name: 'Bench Press', muscle: 'Chest' },
  { id: 2, name: 'Squat', muscle: 'Legs' },
  { id: 3, name: 'Deadlift', muscle: 'Back' },
  { id: 4, name: 'Overhead Press', muscle: 'Shoulders' },
  { id: 5, name: 'Barbell Row', muscle: 'Back' },
  { id: 6, name: 'Pull-up', muscle: 'Back' },
  { id: 7, name: 'Dumbbell Curl', muscle: 'Biceps' },
  { id: 8, name: 'Tricep Dip', muscle: 'Triceps' },
  { id: 9, name: 'Leg Press', muscle: 'Legs' },
  { id: 10, name: 'Cable Fly', muscle: 'Chest' },
  { id: 11, name: 'Lateral Raise', muscle: 'Shoulders' },
  { id: 12, name: 'Romanian Deadlift', muscle: 'Legs' },
];

const TABS = ['Log', 'History', 'PRs', 'Library'];

const muscleColors = {
  Chest: '#ef4444',
  Back: '#3b82f6',
  Legs: '#22c55e',
  Shoulders: '#f59e0b',
  Biceps: '#8b5cf6',
  Triceps: '#ec4899',
};

function getTodayStr() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function loadWorkouts() {
  try {
    const data = localStorage.getItem('gt_workouts');
    if (data) return JSON.parse(data);
    return [];
  } catch (e) {
    return [];
  }
}

export default function App() {
  const [tab, setTab] = useState('Log');
  const [workouts, setWorkouts] = useState(loadWorkouts);
  const [selectedExercise, setSelectedExercise] = useState(EXERCISES[0]);
  const [sets, setSets] = useState([{ weight: '', reps: '' }]);
  const [filter, setFilter] = useState('All');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('gt_workouts', JSON.stringify(workouts));
    } catch (e) {
      console.log('Could not save workouts');
    }
  }, [workouts]);

  const muscles = [
    'All',
    ...Array.from(new Set(EXERCISES.map((e) => e.muscle))),
  ];

  function addSet() {
    setSets([...sets, { weight: '', reps: '' }]);
  }

  function removeSet(i) {
    if (sets.length > 1) setSets(sets.filter((_, idx) => idx !== i));
  }

  function updateSet(i, field, val) {
    setSets(sets.map((s, idx) => (idx === i ? { ...s, [field]: val } : s)));
  }

  function logWorkout() {
    const validSets = sets.filter((s) => s.weight !== '' && s.reps !== '');
    if (validSets.length === 0) return;
    const entry = {
      id: Date.now(),
      date: getTodayStr(),
      timestamp: Date.now(),
      exercise: selectedExercise,
      sets: validSets.map((s) => ({
        weight: parseFloat(s.weight),
        reps: parseInt(s.reps),
      })),
    };
    setWorkouts((prev) => [entry, ...prev]);
    setSets([{ weight: '', reps: '' }]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function getPRs() {
    const prs = {};
    workouts.forEach((w) => {
      const key = w.exercise.name;
      const best = Math.max(...w.sets.map((s) => s.weight));
      if (!prs[key] || best > prs[key].weight) {
        prs[key] = { weight: best, date: w.date, muscle: w.exercise.muscle };
      }
    });
    return Object.entries(prs).sort((a, b) => b[1].weight - a[1].weight);
  }

  const filteredLib =
    filter === 'All' ? EXERCISES : EXERCISES.filter((e) => e.muscle === filter);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0a0a',
        color: '#f0f0f0',
        fontFamily: "'DM Mono', 'Courier New', monospace",
        paddingBottom: 80,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '28px 24px 16px',
          borderBottom: '1px solid #1e1e1e',
          background: 'linear-gradient(180deg, #111 0%, #0a0a0a 100%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span
            style={{
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: '-1px',
              color: '#fff',
            }}
          >
            IRON
          </span>
          <span
            style={{
              fontSize: 26,
              fontWeight: 300,
              color: '#ef4444',
              letterSpacing: '2px',
            }}
          >
            LOG
          </span>
        </div>
        <div
          style={{
            fontSize: 11,
            color: '#444',
            marginTop: 2,
            letterSpacing: '2px',
          }}
        >
          {getTodayStr().toUpperCase()}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px 20px 0' }}>
        {/* LOG TAB */}
        {tab === 'Log' && (
          <div>
            <div
              style={{
                fontSize: 11,
                color: '#555',
                letterSpacing: '2px',
                marginBottom: 14,
              }}
            >
              SELECT EXERCISE
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
                marginBottom: 24,
              }}
            >
              {EXERCISES.slice(0, 6).map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => setSelectedExercise(ex)}
                  style={{
                    background:
                      selectedExercise.id === ex.id ? '#1a1a1a' : 'transparent',
                    border: `1px solid ${
                      selectedExercise.id === ex.id
                        ? muscleColors[ex.muscle] || '#ef4444'
                        : '#222'
                    }`,
                    color: selectedExercise.id === ex.id ? '#fff' : '#666',
                    padding: '10px 12px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    fontSize: 12,
                    textAlign: 'left',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{ex.name}</div>
                  <div
                    style={{
                      fontSize: 10,
                      color: muscleColors[ex.muscle] || '#888',
                      marginTop: 2,
                    }}
                  >
                    {ex.muscle}
                  </div>
                </button>
              ))}
            </div>

            <div
              style={{
                background: '#111',
                border: '1px solid #1e1e1e',
                borderRadius: 10,
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>
                    {selectedExercise.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: muscleColors[selectedExercise.muscle] || '#888',
                      marginTop: 2,
                    }}
                  >
                    {selectedExercise.muscle.toUpperCase()}
                  </div>
                </div>
                <button
                  onClick={addSet}
                  style={{
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    padding: '8px 14px',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontFamily: 'inherit',
                    fontWeight: 700,
                  }}
                >
                  + SET
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '40px 1fr 1fr 32px',
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <div style={{ fontSize: 10, color: '#444' }}>SET</div>
                <div style={{ fontSize: 10, color: '#444' }}>KG</div>
                <div style={{ fontSize: 10, color: '#444' }}>REPS</div>
                <div />
              </div>

              {sets.map((s, i) => (
                <div
                  key={i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 1fr 1fr 32px',
                    gap: 8,
                    marginBottom: 8,
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      background: '#1a1a1a',
                      borderRadius: 4,
                      textAlign: 'center',
                      padding: '8px 0',
                      fontSize: 12,
                      color: '#555',
                    }}
                  >
                    {i + 1}
                  </div>
                  <input
                    value={s.weight}
                    onChange={(e) => updateSet(i, 'weight', e.target.value)}
                    placeholder="0"
                    type="number"
                    style={{
                      background: '#1a1a1a',
                      border: '1px solid #222',
                      color: '#fff',
                      borderRadius: 6,
                      padding: '8px 10px',
                      fontSize: 14,
                      fontFamily: 'inherit',
                      width: '100%',
                      boxSizing: 'border-box',
                    }}
                  />
                  <input
                    value={s.reps}
                    onChange={(e) => updateSet(i, 'reps', e.target.value)}
                    placeholder="0"
                    type="number"
                    style={{
                      background: '#1a1a1a',
                      border: '1px solid #222',
                      color: '#fff',
                      borderRadius: 6,
                      padding: '8px 10px',
                      fontSize: 14,
                      fontFamily: 'inherit',
                      width: '100%',
                      boxSizing: 'border-box',
                    }}
                  />
                  <button
                    onClick={() => removeSet(i)}
                    style={{
                      background: 'transparent',
                      border: '1px solid #2a2a2a',
                      color: '#444',
                      borderRadius: 4,
                      cursor: 'pointer',
                      padding: 6,
                      fontSize: 12,
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={logWorkout}
              style={{
                width: '100%',
                background: saved ? '#22c55e' : '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: 14,
                fontSize: 14,
                fontWeight: 700,
                fontFamily: 'inherit',
                cursor: 'pointer',
                letterSpacing: '1px',
                transition: 'background 0.3s',
              }}
            >
              {saved ? '✓ SAVED!' : 'LOG WORKOUT'}
            </button>
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === 'History' && (
          <div>
            <div
              style={{
                fontSize: 11,
                color: '#555',
                letterSpacing: '2px',
                marginBottom: 16,
              }}
            >
              WORKOUT HISTORY — {workouts.length} ENTRIES
            </div>
            {workouts.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  color: '#333',
                  marginTop: 60,
                  fontSize: 13,
                }}
              >
                No workouts logged yet. Hit the Log tab to start. 💪
              </div>
            ) : (
              workouts.map((w) => (
                <div
                  key={w.id}
                  style={{
                    background: '#111',
                    border: '1px solid #1e1e1e',
                    borderRadius: 10,
                    padding: '14px 16px',
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>
                        {w.exercise.name}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: muscleColors[w.exercise.muscle] || '#888',
                          marginTop: 2,
                        }}
                      >
                        {w.exercise.muscle.toUpperCase()}
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#444' }}>{w.date}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {w.sets.map((s, i) => (
                      <div
                        key={i}
                        style={{
                          background: '#1a1a1a',
                          borderRadius: 4,
                          padding: '5px 10px',
                          fontSize: 12,
                          color: '#aaa',
                        }}
                      >
                        {s.weight}kg × {s.reps}
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 11, color: '#555' }}>
                    Volume:{' '}
                    {w.sets
                      .reduce((acc, s) => acc + s.weight * s.reps, 0)
                      .toFixed(0)}{' '}
                    kg total
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PRs TAB */}
        {tab === 'PRs' && (
          <div>
            <div
              style={{
                fontSize: 11,
                color: '#555',
                letterSpacing: '2px',
                marginBottom: 16,
              }}
            >
              PERSONAL RECORDS
            </div>
            {getPRs().length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  color: '#333',
                  marginTop: 60,
                  fontSize: 13,
                }}
              >
                No PRs yet. Log some sets first!
              </div>
            ) : (
              getPRs().map(([name, pr]) => (
                <div
                  key={name}
                  style={{
                    background: '#111',
                    border: '1px solid #1e1e1e',
                    borderRadius: 10,
                    padding: '14px 16px',
                    marginBottom: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{name}</div>
                    <div
                      style={{
                        fontSize: 10,
                        color: muscleColors[pr.muscle] || '#888',
                        marginTop: 2,
                      }}
                    >
                      {pr.muscle.toUpperCase()} · {pr.date}
                    </div>
                  </div>
                  <div
                    style={{
                      background: '#1a1a1a',
                      border: '1px solid #2a2a2a',
                      borderRadius: 8,
                      padding: '8px 14px',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: '#ef4444',
                      }}
                    >
                      {pr.weight}
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        color: '#444',
                        letterSpacing: '1px',
                      }}
                    >
                      KG
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* LIBRARY TAB */}
        {tab === 'Library' && (
          <div>
            <div
              style={{
                fontSize: 11,
                color: '#555',
                letterSpacing: '2px',
                marginBottom: 12,
              }}
            >
              EXERCISE LIBRARY
            </div>
            <div
              style={{
                display: 'flex',
                gap: 6,
                flexWrap: 'wrap',
                marginBottom: 16,
              }}
            >
              {muscles.map((m) => (
                <button
                  key={m}
                  onClick={() => setFilter(m)}
                  style={{
                    background: filter === m ? '#ef4444' : '#1a1a1a',
                    border: '1px solid ' + (filter === m ? '#ef4444' : '#222'),
                    color: filter === m ? '#fff' : '#666',
                    borderRadius: 20,
                    padding: '5px 12px',
                    fontSize: 11,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
            {filteredLib.map((ex) => (
              <div
                key={ex.id}
                style={{
                  background: '#111',
                  border: '1px solid #1e1e1e',
                  borderRadius: 8,
                  padding: '12px 16px',
                  marginBottom: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 14 }}>{ex.name}</div>
                <div
                  style={{
                    fontSize: 10,
                    color: muscleColors[ex.muscle] || '#888',
                    background: '#1a1a1a',
                    padding: '3px 8px',
                    borderRadius: 10,
                  }}
                >
                  {ex.muscle}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#0d0d0d',
          borderTop: '1px solid #1a1a1a',
          display: 'flex',
        }}
      >
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: tab === t ? '#ef4444' : '#444',
              padding: '14px 0',
              fontFamily: 'inherit',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: '1px',
              borderTop:
                tab === t ? '2px solid #ef4444' : '2px solid transparent',
              transition: 'all 0.15s',
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
