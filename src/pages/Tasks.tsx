import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useApp } from '../context/useApp'
import type { TaskPriority } from '../types'

export function Tasks() {
  const { tasks, subjects, addTask, toggleTaskDone, deleteTask, updateTask } = useApp()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState(() => format(new Date(), "yyyy-MM-dd'T'HH:mm"))
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [subjectId, setSubjectId] = useState<string>('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const iso = new Date(deadline).toISOString()
    addTask({
      title: title.trim(),
      description: description.trim(),
      deadline: iso,
      priority,
      subjectId: subjectId || undefined,
    })
    setTitle('')
    setDescription('')
    setPriority('medium')
  }

  const sorted = [...tasks].sort((a, b) => {
    const pr: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 }
    if (pr[a.priority] !== pr[b.priority]) return pr[a.priority] - pr[b.priority]
    return parseISO(a.deadline).getTime() - parseISO(b.deadline).getTime()
  })

  return (
    <div className="cb-page">
      <header className="cb-page-head">
        <h1>Tasks</h1>
        <p className="cb-muted">Add assignments, set priority, and track deadlines.</p>
      </header>

      <div className="cb-tasks-layout">
        <form className="cb-card cb-task-form" onSubmit={submit}>
          <h2 className="cb-card-title">New task</h2>
          <label className="cb-field">
            <span>Title</span>
            <input className="cb-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label className="cb-field">
            <span>Description</span>
            <textarea className="cb-input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label className="cb-field">
            <span>Deadline</span>
            <input
              className="cb-input"
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </label>
          <label className="cb-field">
            <span>Priority</span>
            <select className="cb-input" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label className="cb-field">
            <span>Subject (optional)</span>
            <select className="cb-input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">—</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="cb-btn cb-btn--primary">
            Add task
          </button>
        </form>

        <div className="cb-task-list-wrap">
          {sorted.map((t) => (
            <article key={t.id} className={`cb-card cb-task-card cb-task-card--${t.priority} ${t.status === 'done' ? 'is-done' : ''}`}>
              <header className="cb-task-card__head">
                <label className="cb-check-label">
                  <input type="checkbox" checked={t.status === 'done'} onChange={() => toggleTaskDone(t.id)} />
                  <span className="cb-task-card__title">{t.title}</span>
                </label>
                <span className={`cb-prio cb-prio--${t.priority}`}>{t.priority}</span>
              </header>
              {t.description && <p className="cb-task-card__desc">{t.description}</p>}
              <p className="cb-muted">
                Due {format(parseISO(t.deadline), 'PPP p')}
              </p>
              <div className="cb-task-card__actions">
                <button
                  type="button"
                  className="cb-btn cb-btn--ghost cb-btn--sm"
                  onClick={() => updateTask(t.id, { priority: 'high' })}
                >
                  Urgent
                </button>
                <button type="button" className="cb-btn cb-btn--ghost cb-btn--sm" onClick={() => deleteTask(t.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
