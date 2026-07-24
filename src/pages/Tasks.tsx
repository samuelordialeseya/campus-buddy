import React, { useState } from 'react'
import { format, parseISO, isToday, isThisWeek, isPast, isFuture, startOfDay, differenceInDays } from 'date-fns'
import { useApp } from '../context/useApp'
import type { TaskPriority, Task } from '../types'

export function Tasks() {
  const { tasks, subjects, addTask, toggleTaskDone, deleteTask, updateTask } = useApp()
  const [title, setTitle] = useState('')
  const [deadline, setDeadline] = useState(() => format(new Date(), "yyyy-MM-dd"))
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [subjectId, setSubjectId] = useState<string>('')
  const [showForm, setShowForm] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const iso = new Date(deadline).toISOString()
    addTask({
      title: title.trim(),
      description: '',
      deadline: iso,
      priority,
      subjectId: subjectId || undefined,
    })
    setTitle('')
    setPriority('medium')
    setShowForm(false)
  }

  const today = startOfDay(new Date())

  const groups: Record<string, Task[]> = {
    'Due Today': [],
    'This Week': [],
    'Later': [],
    'Past Due': []
  }

  tasks.forEach(t => {
    let isValidDate = false
    let d = new Date()
    try {
      if (t.deadline) {
        const parsed = parseISO(t.deadline)
        if (!isNaN(parsed.getTime())) {
          d = parsed
          isValidDate = true
        }
      }
    } catch (e) {
      console.warn("Invalid deadline for task:", t.id)
    }

    if (!isValidDate) {
      groups['Later'].push(t)
    } else {
      const days = differenceInDays(d, today)
      if (days < 0) groups['Past Due'].push(t)
      else if (days === 0) groups['Due Today'].push(t)
      else if (days > 0 && days <= 7) groups['This Week'].push(t)
      else groups['Later'].push(t)
    }
  })

  // Sort each group by deadline then priority
  Object.keys(groups).forEach(k => {
    groups[k].sort((a, b) => {
      const pA = a.priority || 'medium'
      const pB = b.priority || 'medium'
      const pr: Record<string, number> = { high: 0, medium: 1, low: 2 }
      if (pr[pA] !== pr[pB]) return (pr[pA] ?? 1) - (pr[pB] ?? 1)
      
      const timeA = a.deadline ? new Date(a.deadline).getTime() : 0
      const timeB = b.deadline ? new Date(b.deadline).getTime() : 0
      return timeA - timeB
    })
  })

  const getPriorityColor = (p?: string) => {
    if (p === 'high') return '#ef4444'
    if (p === 'medium') return '#f59e0b'
    return '#10b981'
  }

  return (
    <div className="cb-page">
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          <span className="cb-count-badge">{tasks.filter(t => t.status === 'todo').length} to do</span>
        </div>
        <div className="cb-topbar__right">
          <div className="cb-app-tabs" style={{ marginBottom: 0 }}>
            <button className={`cb-app-tabs__btn${viewMode === 'list' ? ' is-active' : ''}`} onClick={() => setViewMode('list')}>
              ≡ List
            </button>
            <button className={`cb-app-tabs__btn${viewMode === 'board' ? ' is-active' : ''}`} onClick={() => setViewMode('board')}>
              ◫ Board
            </button>
          </div>
          {!showForm && (
            <button className="cb-btn cb-btn--primary" onClick={() => setShowForm(true)}>+ Add Task</button>
          )}
        </div>
      </div>

      <div className="cb-page-content">
        {showForm && (
          <form className="cb-subject-form" onSubmit={submit}>
            <div className="cb-subject-form__title">New Task</div>
            <div className="cb-subject-form__grid">
              <div className="cb-form-group">
                <label>Task Title</label>
                <input className="cb-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="cb-form-group">
                <label>Subject</label>
                <select className="cb-input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                  <option value="">No Subject</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="cb-form-group">
                <label>Deadline</label>
                <input className="cb-input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
              </div>
              <div className="cb-form-group">
                <label>Priority</label>
                <select className="cb-input" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="cb-subject-form__actions">
              <button type="button" className="cb-btn cb-btn--secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="cb-btn cb-btn--primary">Add task</button>
            </div>
          </form>
        )}

        {Object.entries(groups).map(([groupName, groupTasks]) => {
          if (groupTasks.length === 0) return null
          
          return (
            <div key={groupName}>
              <div className="cb-month-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {groupName} 
                <span className="cb-badge cb-badge--neutral">{groupTasks.length}</span>
              </div>
              
              {viewMode === 'list' ? (
                <div className="cb-task-table-wrap">
                  <table className="cb-task-table">
                    <thead>
                      <tr>
                        <th style={{ width: 40 }}></th>
                        <th>Task</th>
                        <th>Subject</th>
                        <th>Due date</th>
                        <th>Priority</th>
                        <th style={{ width: 80 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupTasks.map(t => {
                        const subj = subjects.find(s => s.id === t.subjectId)
                        const isDone = t.status === 'done'
                        const color = getPriorityColor(t.priority)
                        let dateStr = 'No Date'
                        try { if (t.deadline) dateStr = format(parseISO(t.deadline), 'MMM d') } catch (e) {}
                        
                        return (
                          <tr key={t.id} className={isDone ? 'is-done' : ''}>
                            <td style={{ textAlign: 'center' }}>
                              <button type="button" style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                fontSize: '1.2rem', color: isDone ? '#22c55e' : 'var(--cb-text-soft)'
                              }} onClick={() => toggleTaskDone(t.id)}>
                                {isDone ? '✓' : '○'}
                              </button>
                            </td>
                            <td className="cb-tt-title">{t.title}</td>
                            <td className="cb-tt-subj">{subj?.name ?? '—'}</td>
                            <td className="cb-tt-date">{dateStr}</td>
                            <td>
                              <span className="cb-tt-priority" style={{ background: `${color}22`, color: color, textTransform: 'capitalize' }}>
                                {t.priority || 'medium'}
                              </span>
                            </td>
                            <td>
                              <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => deleteTask(t.id)}>
                                Delete
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="cb-cards-grid">
                  {groupTasks.map(t => {
                    const subj = subjects.find(s => s.id === t.subjectId)
                    const isDone = t.status === 'done'
                    const color = getPriorityColor(t.priority)
                    let dateStr = 'No Date'
                    try { if (t.deadline) dateStr = format(parseISO(t.deadline), 'MMM d') } catch (e) {}
                    
                    return (
                      <div key={t.id} className="cb-hw-card" style={{ opacity: isDone ? 0.6 : 1 }}>
                        <div className="cb-hw-card__header">
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                            <button type="button" style={{
                              background: 'none', border: 'none', cursor: 'pointer', marginTop: 2,
                              fontSize: '1.2rem', color: isDone ? '#22c55e' : 'var(--cb-text-soft)', padding: 0
                            }} onClick={() => toggleTaskDone(t.id)}>
                              {isDone ? '✓' : '○'}
                            </button>
                            <div>
                              <h3 className="cb-hw-card__title" style={{ textDecoration: isDone ? 'line-through' : 'none' }}>{t.title}</h3>
                              <div style={{ fontSize: '0.75rem', color: 'var(--cb-text-soft)', marginTop: 2 }}>{subj?.name ?? 'No Subject'}</div>
                            </div>
                          </div>
                          <span className="cb-type-badge" style={{ background: `${color}15`, color: color, border: `1px solid ${color}30` }}>
                            {t.priority || 'medium'}
                          </span>
                        </div>
                        <div className="cb-hw-card__footer">
                          <span className="cb-hw-due" style={{ color: groupName === 'Past Due' ? '#ef4444' : 'var(--cb-text-soft)' }}>
                            📅 {dateStr}
                          </span>
                          <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => deleteTask(t.id)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}

        {tasks.length === 0 && (
          <div className="cb-empty-state">
            <div className="cb-empty-state__icon">📝</div>
            <div className="cb-empty-state__text">No tasks yet.</div>
            <div className="cb-empty-state__sub">Add personal tasks and track your to-do list here.</div>
          </div>
        )}
      </div>
    </div>
  )
}
