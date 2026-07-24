import React, { useEffect, useState } from 'react'
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { useApp } from '../context/useApp'
import { useRole } from '../hooks/useRole'
import { 
  format, parseISO, startOfMonth, endOfMonth, startOfWeek, endOfWeek, 
  eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday 
} from 'date-fns'

interface CalendarEvent {
  id: string
  title: string
  date: string
  type: 'exam' | 'deadline' | 'holiday' | 'event' | 'enrollment'
  description?: string
  createdBy: string
}

const emptyForm = {
  title: '',
  date: '',
  type: 'event' as CalendarEvent['type'],
  description: '',
}

const TYPE_COLORS: Record<string, string> = {
  exam: '#ef4444', 
  deadline: '#f59e0b', 
  holiday: '#10b981', 
  event: '#6366f1', 
  enrollment: '#a855f7'
}

export function CalendarPage() {
  const { activeBlockId, userName } = useApp()
  const { canPost } = useRole()
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())

  useEffect(() => {
    if (!activeBlockId) { setLoading(false); return }
    const db = getDb()
    const q = query(collection(db, 'blocks', activeBlockId, 'calendar'), orderBy('date', 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() } as CalendarEvent)))
      setLoading(false)
    }, () => setLoading(false))
    return () => unsub()
  }, [activeBlockId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBlockId) return
    setSaving(true)
    try {
      await addDoc(collection(getDb(), 'blocks', activeBlockId, 'calendar'), {
        title: form.title,
        date: new Date(form.date).toISOString(),
        type: form.type,
        description: form.description,
        createdBy: userName,
        createdAt: serverTimestamp()
      })
      setShowForm(false)
      setForm(emptyForm)
    } catch (err) {
      console.error(err)
      alert('Failed to add event.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!activeBlockId || !confirm('Delete this event?')) return
    await deleteDoc(doc(getDb(), 'blocks', activeBlockId, 'calendar', id))
  }

  // Generate calendar grid
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate })

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1))
  const goToToday = () => {
    setCurrentDate(new Date())
    setSelectedDate(new Date())
  }

  // Events for selected date
  const agendaEvents = events.filter(e => {
    try {
      if (!e.date) return false;
      const d = parseISO(e.date);
      if (isNaN(d.getTime())) return false;
      return isSameDay(d, selectedDate);
    } catch {
      return false;
    }
  })

  return (
    <div className="cb-page" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          <span className="cb-count-badge">{events.length} event{events.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="cb-topbar__right">
          {canPost && !showForm && (
            <button className="cb-btn cb-btn--primary" onClick={() => setShowForm(true)}>+ Add Event</button>
          )}
        </div>
      </div>

      <div className="cb-page-content" style={{ display: 'flex', gap: '24px', flex: 1, minHeight: 0 }}>
        {/* Left side: Calendar Grid */}
        <div className="cb-glass-card" style={{ flex: 2, display: 'flex', flexDirection: 'column', padding: '24px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', color: 'var(--cb-heading)', fontWeight: 600 }}>
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={goToToday}>Today</button>
              <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={prevMonth}>&lt;</button>
              <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={nextMonth}>&gt;</button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', flex: 1 }}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} style={{ textAlign: 'center', fontWeight: 600, color: 'var(--cb-text-soft)', fontSize: '0.8rem', paddingBottom: '8px' }}>
                {day}
              </div>
            ))}
            
            {calendarDays.map((day, idx) => {
              const isSelected = isSameDay(day, selectedDate)
              const isCurrentMonth = isSameMonth(day, monthStart)
              const isTodayDate = isToday(day)
              
              // Find events for this day
              const dayEvents = events.filter(e => {
                try {
                  if (!e.date) return false;
                  const d = parseISO(e.date);
                  if (isNaN(d.getTime())) return false;
                  return isSameDay(d, day);
                } catch {
                  return false;
                }
              })
              
              return (
                <div 
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  style={{ 
                    minHeight: '80px', 
                    padding: '8px',
                    borderRadius: '12px',
                    border: isSelected ? '2px solid #6366f1' : '1px solid rgba(0,0,0,0.05)',
                    background: isSelected ? 'rgba(99,102,241,0.05)' : isCurrentMonth ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.02)',
                    opacity: isCurrentMonth ? 1 : 0.4,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ 
                    width: '28px', height: '28px', 
                    borderRadius: '50%', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isTodayDate ? '#6366f1' : 'transparent',
                    color: isTodayDate ? '#fff' : 'inherit',
                    fontWeight: isTodayDate ? 600 : 500,
                    fontSize: '0.9rem',
                    marginBottom: '4px'
                  }}>
                    {format(day, 'd')}
                  </div>
                  
                  {/* Event Indicators */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: 'auto' }}>
                    {dayEvents.slice(0, 3).map((e, i) => (
                      <div key={i} style={{ 
                        width: '6px', height: '6px', borderRadius: '50%', 
                        background: TYPE_COLORS[e.type] ?? '#cbd5e1'
                      }} />
                    ))}
                    {dayEvents.length > 3 && (
                      <div style={{ fontSize: '0.6rem', color: 'var(--cb-text-soft)', lineHeight: '6px' }}>+</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right side: Agenda & Forms */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
          
          {showForm && canPost && (
            <form className="cb-subject-form" onSubmit={handleSubmit} style={{ margin: 0 }}>
              <div className="cb-subject-form__title">Add Event</div>
              <div className="cb-subject-form__grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="cb-form-group">
                  <label>Title</label>
                  <input className="cb-input" required value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div className="cb-form-group">
                  <label>Date</label>
                  <input className="cb-input" type="date" required value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div className="cb-form-group">
                  <label>Type</label>
                  <select className="cb-input" required value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value as CalendarEvent['type'] }))}>
                    <option value="exam">📝 Exam</option>
                    <option value="deadline">⏳ Deadline</option>
                    <option value="holiday">🎉 Holiday</option>
                    <option value="event">📌 Event</option>
                    <option value="enrollment">🗒️ Enrollment</option>
                  </select>
                </div>
                <div className="cb-form-group">
                  <label>Description</label>
                  <input className="cb-input" value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
              </div>
              <div className="cb-subject-form__actions">
                <button type="button" className="cb-btn cb-btn--secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="cb-btn cb-btn--primary" disabled={saving}>Add</button>
              </div>
            </form>
          )}

          <div className="cb-glass-card" style={{ padding: '24px', flex: 1 }}>
            <h3 style={{ margin: '0 0 16px', color: 'var(--cb-heading)', fontSize: '1.1rem' }}>
              Agenda for {format(selectedDate, 'MMM d, yyyy')}
            </h3>
            
            {loading ? (
              <div className="cb-loading-state" style={{ minHeight: '100px' }}>Loading…</div>
            ) : agendaEvents.length === 0 ? (
              <div className="cb-empty-state" style={{ minHeight: '200px', padding: '20px' }}>
                <div className="cb-empty-state__icon" style={{ fontSize: '2rem' }}>☕</div>
                <div className="cb-empty-state__text" style={{ fontSize: '0.9rem' }}>No events scheduled.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {agendaEvents.map(ev => (
                  <div key={ev.id} style={{ 
                    padding: '12px', borderRadius: '10px', 
                    borderLeft: `4px solid ${TYPE_COLORS[ev.type]}`,
                    background: 'rgba(0,0,0,0.02)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ fontWeight: 600, color: 'var(--cb-heading)' }}>{ev.title}</div>
                      <span className={`cb-type-badge cb-type-badge--${ev.type}`} style={{ fontSize: '0.65rem' }}>{ev.type}</span>
                    </div>
                    {ev.description && <div style={{ fontSize: '0.8rem', color: 'var(--cb-text)', marginTop: '4px' }}>{ev.description}</div>}
                    
                    {canPost && (
                      <div style={{ marginTop: '12px', textAlign: 'right' }}>
                        <button className="cb-btn cb-btn--ghost cb-btn--sm" style={{ color: '#ef4444', padding: '4px 8px' }} onClick={() => void handleDelete(ev.id)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
