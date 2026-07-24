import { useMemo, useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  eachDayOfInterval,
  endOfWeek,
  format,
  differenceInDays,
  isSameDay,
  isAfter,
  parseISO,
  startOfDay,
  startOfWeek,
} from 'date-fns'
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { useApp } from '../context/useApp'
import {
  IconCheck,
  IconCircle,
  IconPause,
  IconPlay,
} from '../components/Icons'
import { BentoCardWrapper, GlobalSpotlight } from '../components/MagicBento'

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n))
}

// ─── Greeting helper ───────────────────────────────────────────────────────────
function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

// ─── Priority colour map ────────────────────────────────────────────────────────
const PRIORITY_COLOR: Record<string, string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#22c55e',
}

export function Dashboard() {
  const {
    userName,
    tasks,
    subjects,
    studyHoursThisWeek,
    toggleTaskDone,
    addTask,
  } = useApp()
  const navigate = useNavigate()
  const gridRef = useRef<HTMLDivElement>(null)

  // ── Timer state ──────────────────────────────────────────────────────────────
  const [timerOn, setTimerOn] = useState(false)
  const [timerSecs, setTimerSecs] = useState(25 * 60) // 25-min pomodoro
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work')

  useEffect(() => {
    if (!timerOn) return
    const id = window.setInterval(() => {
      setTimerSecs((s) => {
        if (s <= 1) {
          setTimerOn(false)
          setTimerMode((m) => {
            const next = m === 'work' ? 'break' : 'work'
            setTimeout(() => setTimerSecs(next === 'work' ? 25 * 60 : 5 * 60), 0)
            return next
          })
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [timerOn])

  const resetTimer = () => {
    setTimerOn(false)
    setTimerSecs(timerMode === 'work' ? 25 * 60 : 5 * 60)
  }

  // ── Quick add task ────────────────────────────────────────────────────────────
  const [quickTask, setQuickTask] = useState('')
  
  // ── Upcoming Calendar Events ──────────────────────────────────────────────────
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([])
  const { activeBlockId } = useApp()
  
  useEffect(() => {
    if (!activeBlockId) return
    const db = getDb()
    const todayStr = new Date().toISOString()
    const q = query(
      collection(db, 'blocks', activeBlockId, 'calendar'),
      where('date', '>=', todayStr),
      orderBy('date', 'asc'),
      limit(3)
    )
    const unsub = onSnapshot(q, (snap) => {
      setUpcomingEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [activeBlockId])

  const addQuickTask = () => {
    const t = quickTask.trim()
    if (!t) return
    addTask({
      title: t,
      description: '',
      deadline: new Date(Date.now() + 86400000).toISOString(),
      priority: 'medium',
    })
    setQuickTask('')
  }

  // ── AI draft removed ──

  // ── Derived data ──────────────────────────────────────────────────────────────
  const today = startOfDay(new Date())

  // Safe date parser to prevent crashes with date-fns
  const safeParseDate = (dateStr: string | undefined): Date | null => {
    if (!dateStr) return null;
    const d = parseISO(dateStr);
    return isNaN(d.getTime()) ? null : d;
  }

  const dueToday = useMemo(
    () => tasks.filter((t) => {
      const d = safeParseDate(t.deadline);
      return d ? isSameDay(d, today) : false;
    }),
    [tasks, today],
  )
  const completedCount = tasks.filter((t) => t.status === 'done').length
  const totalTasks = tasks.length
  const totalActive = tasks.filter((t) => t.status === 'todo').length
  const overallPct = totalTasks ? Math.round((completedCount / totalTasks) * 100) : 0
  
  // Upcoming 5 tasks sorted by deadline
  const upcoming = useMemo(
    () =>
      [...tasks]
        .filter((t) => {
          if (t.status !== 'todo') return false;
          const d = safeParseDate(t.deadline);
          return d ? isAfter(d, today) : false;
        })
        .sort((a, b) => {
          const dA = safeParseDate(a.deadline);
          const dB = safeParseDate(b.deadline);
          const tA = dA ? dA.getTime() : 0;
          const tB = dB ? dB.getTime() : 0;
          return tA - tB;
        })
        .slice(0, 5),
    [tasks, today],
  )

  // Week study bars
  const weekStart = startOfWeek(today, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: endOfWeek(today, { weekStartsOn: 1 }) })
  const todayIdx = weekDays.findIndex((d) => isSameDay(d, today))
  const dayHeights = [38, 55, 45, 70, 85, 30, 20]

  const studyTarget = 20
  const studyPct = clamp(Math.round((studyHoursThisWeek / studyTarget) * 100), 0, 100)

  // Timer display
  const timerM = Math.floor(timerSecs / 60)
  const timerS = timerSecs % 60
  const timerTotal = timerMode === 'work' ? 25 * 60 : 5 * 60
  const ringPct = clamp(timerSecs / timerTotal, 0, 1)
  const CIRC = 2 * Math.PI * 44 // r=44

  return (
    <div className="cb-dashboard">
      <GlobalSpotlight gridRef={gridRef} glowColor="190, 100, 255" spotlightRadius={200} />

      <div className="cb-bento-grid bento-section" ref={gridRef}>

        {/* ── ROW 1+2 LEFT: Big hero card ── */}
        <BentoCardWrapper className="cb-card cb-bento-card cb-bento--hero magic-bento-card--border-glow" enableTilt={false} clickEffect>
          <div className="cb-hero-blob" aria-hidden />
          <div className="cb-hero-content">
            <p className="cb-hero__greeting">{getGreeting()},</p>
            <h1 className="cb-hero__title">{userName} 👋</h1>
            <p className="cb-hero__sub">
              {dueToday.filter(t => t.status === 'todo').length > 0
                ? `You have ${dueToday.filter(t => t.status === 'todo').length} task${dueToday.filter(t => t.status === 'todo').length !== 1 ? 's' : ''} due today.`
                : "You're all caught up for today!"}
            </p>
            <div className="cb-hero-actions">
              <button type="button" className="cb-bento-btn cb-hero-btn" onClick={() => navigate('/tasks')}>
                View Tasks →
              </button>
            </div>
          </div>
          {/* Hero character image */}
          <img
            src="/student-hero.png"
            alt="Student character"
            className="cb-hero-character"
            aria-hidden
          />
          <div className="cb-hero-stats-row">
            <StatPill value={dueToday.filter(t => t.status === 'todo').length} label="Due today" color="#ef4444" />
            <StatPill value={completedCount} label="Completed" color="#22c55e" />
            <StatPill value={totalActive} label="Open tasks" color="#6366f1" />
            <StatPill value={subjects.length} label="Subjects" color="#f59e0b" />
          </div>
        </BentoCardWrapper>

        {/* ── ROW 1 RIGHT: Study hours chart ── */}
        <BentoCardWrapper className="cb-card cb-bento-card cb-bento--study magic-bento-card--border-glow" enableTilt={false} clickEffect>
          <div className="cb-bento-head">
            <span className="cb-bento-label">Study Hours</span>
            <strong className="cb-bento-big">{studyHoursThisWeek.toFixed(1)}h</strong>
          </div>
          <div className="cb-study-pct-bar">
            <div className="cb-study-pct-fill" style={{ width: `${studyPct}%` }} />
          </div>
          <p className="cb-muted" style={{ fontSize: '0.72rem' }}>
            {studyPct}% of {studyTarget}h weekly goal
          </p>
          <div className="cb-bar-week">
            {weekDays.map((d, i) => (
              <div key={d.toISOString()} className="cb-bar-week__col">
                <div
                  className={`cb-bar-week__bar ${i === todayIdx ? 'is-today' : ''}`}
                  style={{ height: `${dayHeights[i] ?? 30}%` }}
                />
                <span className="cb-bar-week__lbl">{format(d, 'EEE').slice(0, 1)}</span>
              </div>
            ))}
          </div>
        </BentoCardWrapper>

        {/* ── ROW 2 RIGHT: Pomodoro timer ── */}
        <BentoCardWrapper className="cb-card cb-bento-card cb-bento--timer magic-bento-card--border-glow" enableTilt={false} clickEffect>
          <div className="cb-bento-head">
            <span className="cb-bento-label">Pomodoro</span>
            <div className="cb-pomo-mode">
              <button type="button" className={`cb-pomo-tab ${timerMode === 'work' ? 'is-active' : ''}`}
                onClick={() => { setTimerMode('work'); setTimerSecs(25 * 60); setTimerOn(false) }}>
                Focus
              </button>
              <button type="button" className={`cb-pomo-tab ${timerMode === 'break' ? 'is-active' : ''}`}
                onClick={() => { setTimerMode('break'); setTimerSecs(5 * 60); setTimerOn(false) }}>
                Break
              </button>
            </div>
          </div>
          <div className="cb-timer-ring-wrap">
            <svg className="cb-timer-ring" viewBox="0 0 100 100" aria-hidden>
              <defs>
                <linearGradient id="timer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={timerMode === 'work' ? '#818cf8' : '#34d399'} />
                  <stop offset="100%" stopColor={timerMode === 'work' ? '#4f46e5' : '#059669'} />
                </linearGradient>
              </defs>
              <circle className="cb-timer-ring__bg" cx="50" cy="50" r="44" />
              <circle className="cb-timer-ring__fg" cx="50" cy="50" r="44"
                strokeDasharray={`${ringPct * CIRC} ${CIRC}`}
                transform="rotate(-90 50 50)" stroke="url(#timer-grad)" />
            </svg>
            <div className="cb-timer-center">
              <span className="cb-timer-digits">
                {String(timerM).padStart(2, '0')}:{String(timerS).padStart(2, '0')}
              </span>
              <span className="cb-muted">{timerMode === 'work' ? 'Focus' : 'Break'}</span>
            </div>
          </div>
          <div className="cb-timer-actions">
            <button type="button" className="cb-round-btn" onClick={() => setTimerOn(v => !v)}>
              {timerOn ? <IconPause /> : <IconPlay />}
            </button>
            <button type="button" className="cb-round-btn cb-round-btn--ghost" onClick={resetTimer}>↺</button>
          </div>
        </BentoCardWrapper>

        {/* ── ROW 3: Full-width tasks table ── */}
        <BentoCardWrapper className="cb-card cb-bento-card cb-bento--table magic-bento-card--border-glow" enableTilt={false} clickEffect>
          <div className="cb-bento-head">
            <span className="cb-bento-label">Your tasks this period</span>
            <button type="button" className="cb-bento-link" onClick={() => navigate('/tasks')}>View all →</button>
          </div>
          <div className="cb-task-table-wrap">
            <table className="cb-task-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Task</th>
                  <th>Subject</th>
                  <th>Due date</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.slice(0, 6).map(t => {
                  const subj = subjects.find(s => s.id === t.subjectId)
                  return (
                    <tr key={t.id} className={t.status === 'done' ? 'is-done' : ''}>
                      <td>
                        <button type="button" className="cb-task-row__check" onClick={() => toggleTaskDone(t.id)}>
                          {t.status === 'done' ? <IconCheck /> : <IconCircle />}
                        </button>
                      </td>
                      <td className="cb-tt-title">{t.title}</td>
                      <td className="cb-tt-subj">{subj?.name ?? '—'}</td>
                      <td className="cb-tt-date">
                        {safeParseDate(t.deadline) ? format(safeParseDate(t.deadline)!, 'MMM d') : 'No Date'}
                      </td>
                      <td>
                        <span className="cb-tt-priority" style={{ background: `${PRIORITY_COLOR[t.priority]}22`, color: PRIORITY_COLOR[t.priority] }}>
                          {t.priority}
                        </span>
                      </td>
                      <td>
                        <span className={`cb-tt-status ${t.status}`}>{t.status}</span>
                      </td>
                    </tr>
                  )
                })}
                {tasks.length === 0 && (
                  <tr><td colSpan={6} className="cb-tt-empty">No tasks yet — add one!</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </BentoCardWrapper>

        {/* ── ROW 4 COL 1: Overall progress ring ── */}
        <BentoCardWrapper className="cb-card cb-bento-card cb-bento--ring magic-bento-card--border-glow" enableTilt={false} clickEffect>
          <span className="cb-bento-label">Overall Progress</span>
          <div className="cb-ring-wrap">
            <svg className="cb-ring-svg" viewBox="0 0 100 100">
              <circle className="cb-ring-bg" cx="50" cy="50" r="44" />
              <circle className="cb-ring-fg cb-ring-fg--violet" cx="50" cy="50" r="44"
                strokeDasharray={`${(overallPct / 100) * (2 * Math.PI * 44)} ${2 * Math.PI * 44}`}
                transform="rotate(-90 50 50)" />
            </svg>
            <div className="cb-ring-center">
              <span className="cb-ring-pct">{overallPct}%</span>
              <span className="cb-ring-sub">done</span>
            </div>
          </div>
          <div className="cb-ring-stats">
            <span><b>{completedCount}</b> done</span>
            <span><b>{totalActive}</b> open</span>
          </div>
        </BentoCardWrapper>

        {/* ── ROW 4 COL 2: Upcoming deadlines ── */}
        <BentoCardWrapper className="cb-card cb-bento-card cb-bento--deadlines magic-bento-card--border-glow" enableTilt={false} clickEffect>
          <span className="cb-bento-label">Upcoming Deadlines</span>
          <ul className="cb-deadline-list">
            {upcoming.length === 0 && <li className="cb-deadline-empty">No upcoming tasks 🎉</li>}
            {upcoming.map(t => {
              const d = safeParseDate(t.deadline);
              const daysLeft = d ? differenceInDays(d, today) : 0;
              return (
                <li key={t.id} className="cb-deadline-item">
                  <span className="cb-deadline-dot" style={{ background: PRIORITY_COLOR[t.priority] }} />
                  <div className="cb-deadline-info">
                    <span className="cb-deadline-title">{t.title}</span>
                    <span className="cb-deadline-sub">
                      {daysLeft === 0 ? 'Due today' : daysLeft === 1 ? 'Tomorrow' : `In ${daysLeft} days`}
                    </span>
                  </div>
                  <span className="cb-deadline-date">
                    {safeParseDate(t.deadline) ? format(safeParseDate(t.deadline)!, 'MMM d') : 'No Date'}
                  </span>
                </li>
              )
            })}
          </ul>
        </BentoCardWrapper>

        {/* ── ROW 4 COL 3: Upcoming Calendar Events ── */}
        <BentoCardWrapper className="cb-card cb-bento-card cb-bento--events magic-bento-card--border-glow" enableTilt={false} clickEffect>
          <div className="cb-bento-head">
            <span className="cb-bento-label">Upcoming Events</span>
            <button type="button" className="cb-bento-link" onClick={() => navigate('/calendar')}>View all →</button>
          </div>
          <ul className="cb-deadline-list">
            {upcomingEvents.length === 0 && <li className="cb-deadline-empty">No upcoming events 📅</li>}
            {upcomingEvents.map(ev => {
              const d = safeParseDate(ev.date);
              const daysLeft = d ? differenceInDays(d, today) : 0;
              return (
                <li key={ev.id} className="cb-deadline-item">
                  <div className="cb-deadline-info">
                    <span className="cb-deadline-title" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className={`cb-type-badge cb-type-badge--${ev.type}`}>{ev.type}</span>
                      {ev.title}
                    </span>
                    <span className="cb-deadline-sub">
                      {daysLeft === 0 ? 'Today' : daysLeft === 1 ? 'Tomorrow' : `In ${daysLeft} days`}
                    </span>
                  </div>
                  <span className="cb-deadline-date">
                    {safeParseDate(ev.date) ? format(safeParseDate(ev.date)!, 'MMM d') : 'No Date'}
                  </span>
                </li>
              )
            })}
          </ul>
        </BentoCardWrapper>





      </div>
    </div>
  )
}

// ─── Sub-components ────────────────────────────────────────────────────────────
function StatPill({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="cb-stat-pill">
      <span className="cb-stat-pill__num" style={{ color }}>{value}</span>
      <span className="cb-stat-pill__lbl">{label}</span>
    </div>
  )
}
