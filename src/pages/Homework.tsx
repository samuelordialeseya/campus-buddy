import React, { useEffect, useMemo, useState } from 'react'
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
import { format, parseISO, differenceInDays, startOfDay, isAfter } from 'date-fns'

interface HomeworkItem {
  id: string
  title: string
  description?: string
  dueDate: string
  subjectCode: string
  postedBy: string
  createdAt: any
}

interface ReminderItem {
  id: string
  title: string
  subjectCode: string
  dueDate: string
  platform: string
  link?: string
  postedBy: string
  createdAt: any
}

const emptyHomework = { title: '', description: '', dueDate: '', subjectCode: '' }
const emptyReminder = { title: '', subjectCode: '', dueDate: '', platform: '', link: '' }

// Safe date parser
const safeParseDate = (dateStr: string | undefined): Date | null => {
  if (!dateStr) return null
  try {
    const d = parseISO(dateStr)
    return isNaN(d.getTime()) ? null : d
  } catch {
    return null
  }
}

export function Homework() {
  const { activeBlockId, subjects, userName, blockCode } = useApp()
  const { canPost } = useRole()
  const [activeTab, setActiveTab] = useState<'homework' | 'reminders'>('homework')

  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([])
  const [reminders, setReminders] = useState<ReminderItem[]>([])
  const [loading, setLoading] = useState(false)

  const [showHomeworkForm, setShowHomeworkForm] = useState(false)
  const [hwForm, setHwForm] = useState(emptyHomework)

  const [showReminderForm, setShowReminderForm] = useState(false)
  const [remForm, setRemForm] = useState(emptyReminder)

  const [saving, setSaving] = useState(false)

  // Filter state
  const [filterSubject, setFilterSubject] = useState('All')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  const today = startOfDay(new Date())

  useEffect(() => {
    if (!activeBlockId) { setLoading(false); return }
    const db = getDb()

    const qHw = query(collection(db, 'blocks', activeBlockId, 'homework'), orderBy('dueDate', 'asc'))
    const unsubHw = onSnapshot(qHw, (snap) => {
      setHomeworks(snap.docs.map(d => ({ id: d.id, ...d.data() } as HomeworkItem)))
    })

    const qRem = query(collection(db, 'blocks', activeBlockId, 'reminders'), orderBy('dueDate', 'asc'))
    const unsubRem = onSnapshot(qRem, (snap) => {
      setReminders(snap.docs.map(d => ({ id: d.id, ...d.data() } as ReminderItem)))
      setLoading(false)
    })

    return () => { unsubHw(); unsubRem() }
  }, [activeBlockId])

  const handleHwSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBlockId) return
    setSaving(true)
    try {
      await addDoc(collection(getDb(), 'blocks', activeBlockId, 'homework'), {
        ...hwForm,
        dueDate: new Date(hwForm.dueDate).toISOString(),
        postedBy: userName,
        createdAt: serverTimestamp()
      })
      setShowHomeworkForm(false)
      setHwForm(emptyHomework)
    } catch (err) {
      console.error(err)
      alert('Failed to save homework')
    } finally {
      setSaving(false)
    }
  }

  const handleRemSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBlockId) return
    setSaving(true)
    try {
      await addDoc(collection(getDb(), 'blocks', activeBlockId, 'reminders'), {
        ...remForm,
        dueDate: new Date(remForm.dueDate).toISOString(),
        postedBy: userName,
        createdAt: serverTimestamp()
      })
      setShowReminderForm(false)
      setRemForm(emptyReminder)
    } catch (err) {
      console.error(err)
      alert('Failed to save reminder')
    } finally {
      setSaving(false)
    }
  }

  const deleteHomework = async (id: string) => {
    if (!activeBlockId || !confirm('Delete this homework?')) return
    await deleteDoc(doc(getDb(), 'blocks', activeBlockId, 'homework', id))
  }

  const deleteReminder = async (id: string) => {
    if (!activeBlockId || !confirm('Delete this reminder?')) return
    await deleteDoc(doc(getDb(), 'blocks', activeBlockId, 'reminders', id))
  }

  const getDueLabel = (dateStr: string) => {
    const d = safeParseDate(dateStr)
    if (!d) return { label: 'No date', urgent: false }
    const days = differenceInDays(d, today)
    if (days < 0) return { label: 'Overdue', urgent: true }
    if (days === 0) return { label: 'Due today', urgent: true }
    if (days === 1) return { label: 'Tomorrow', urgent: false }
    return { label: `${days} days left`, urgent: false }
  }

  // Derived stats for header chips
  const stats = useMemo(() => {
    const due = homeworks.filter(hw => {
      const d = safeParseDate(hw.dueDate)
      if (!d) return false
      const days = differenceInDays(d, today)
      return days >= 0
    }).length
    const overdue = homeworks.filter(hw => {
      const d = safeParseDate(hw.dueDate)
      if (!d) return false
      return differenceInDays(d, today) < 0
    }).length
    const completed = 0 // no completed state tracked yet on homework items; placeholder
    return { due, overdue, completed }
  }, [homeworks, today])

  // Filtered & sorted homeworks
  const filteredHomeworks = useMemo(() => {
    let list = [...homeworks]
    if (filterSubject !== 'All') list = list.filter(hw => hw.subjectCode === filterSubject)
    list.sort((a, b) => {
      const dA = safeParseDate(a.dueDate)?.getTime() ?? 0
      const dB = safeParseDate(b.dueDate)?.getTime() ?? 0
      return sortOrder === 'asc' ? dA - dB : dB - dA
    })
    return list
  }, [homeworks, filterSubject, sortOrder])

  const hasData = activeTab === 'homework' ? homeworks.length > 0 : reminders.length > 0

  return (
    <div className="cb-page">

      {/* ── Rich Page Header ── */}
      <div className="cb-hw-header">
        <div className="cb-hw-header__left">
          <div className="cb-hw-header__text">
            <h1 className="cb-hw-title">Homework</h1>
            <div className="cb-hw-subline">
              <span className="cb-hw-workspace">{blockCode ?? 'Workspace'}</span>
              <span className="cb-hw-chip cb-hw-chip--due">{stats.due} Due</span>
              <span className="cb-hw-chip cb-hw-chip--overdue">{stats.overdue} Overdue</span>
              <span className="cb-hw-chip cb-hw-chip--done">{stats.completed} Completed</span>
            </div>
          </div>
        </div>

        <div className="cb-hw-header__right">
          {canPost && activeTab === 'homework' && !showHomeworkForm && (
            <button className="cb-btn cb-btn--charcoal" onClick={() => setShowHomeworkForm(true)}>
              + Post Homework
            </button>
          )}
          {canPost && activeTab === 'reminders' && !showReminderForm && (
            <button className="cb-btn cb-btn--charcoal" onClick={() => setShowReminderForm(true)}>
              + Add Reminder
            </button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="cb-hw-divider" />

      {/* Apple-style segmented tabs */}
      <div className="cb-app-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'homework'}
          className={`cb-app-tabs__btn${activeTab === 'homework' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('homework')}
        >
          📋 Homework Board
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reminders'}
          className={`cb-app-tabs__btn${activeTab === 'reminders' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('reminders')}
        >
          ⏰ Submission Reminders
        </button>
      </div>

      {/* Filter Bar */}
      {activeTab === 'homework' && (
        <div className={`cb-hw-filters${!hasData ? ' cb-hw-filters--dimmed' : ''}`}>
          <select
            className="cb-hw-filter-select"
            value={filterSubject}
            onChange={e => setFilterSubject(e.target.value)}
            disabled={!hasData}
          >
            <option value="All">All Subjects</option>
            {subjects.map(s => (
              <option key={s.id} value={s.code}>{s.code} – {s.name}</option>
            ))}
          </select>
          <select
            className="cb-hw-filter-select"
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value as 'asc' | 'desc')}
            disabled={!hasData}
          >
            <option value="asc">Sort by Due Date ↑</option>
            <option value="desc">Sort by Due Date ↓</option>
          </select>
        </div>
      )}

      <div className="cb-page-content">
        {/* ─── HOMEWORK TAB ─── */}
        {activeTab === 'homework' && (
          <>
            {showHomeworkForm && (
              <form className="cb-subject-form" onSubmit={handleHwSubmit}>
                <div className="cb-subject-form__title">Post Homework</div>
                <div className="cb-subject-form__grid">
                  <div className="cb-form-group">
                    <label>Title</label>
                    <input className="cb-input" required value={hwForm.title}
                      onChange={e => setHwForm(f => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div className="cb-form-group">
                    <label>Subject</label>
                    <select className="cb-input" required value={hwForm.subjectCode}
                      onChange={e => setHwForm(f => ({ ...f, subjectCode: e.target.value }))}>
                      <option value="" disabled>Select Subject</option>
                      {subjects.map(s => <option key={s.id} value={s.code}>{s.code} – {s.name}</option>)}
                    </select>
                  </div>
                  <div className="cb-form-group">
                    <label>Due Date</label>
                    <input className="cb-input" type="date" required value={hwForm.dueDate}
                      onChange={e => setHwForm(f => ({ ...f, dueDate: e.target.value }))} />
                  </div>
                  <div className="cb-form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Description (optional)</label>
                    <textarea className="cb-input" rows={2} value={hwForm.description}
                      onChange={e => setHwForm(f => ({ ...f, description: e.target.value }))} />
                  </div>
                </div>
                <div className="cb-subject-form__actions">
                  <button type="button" className="cb-btn cb-btn--secondary" onClick={() => setShowHomeworkForm(false)}>Cancel</button>
                  <button type="submit" className="cb-btn cb-btn--charcoal" disabled={saving}>{saving ? 'Posting…' : 'Post'}</button>
                </div>
              </form>
            )}

            {loading ? (
              <div className="cb-loading-state">Loading homework…</div>
            ) : filteredHomeworks.length === 0 ? (
              <div className="cb-empty-state cb-empty-state--content">
                <div className="cb-empty-state__icon-badge">📋</div>
                <div className="cb-empty-state__text">No homework posted yet</div>
                <div className="cb-empty-state__sub">Reps and officers can post homework for the block.</div>
                {canPost && (
                  <button
                    className="cb-btn cb-btn--charcoal-ghost"
                    style={{ marginTop: 16 }}
                    onClick={() => setShowHomeworkForm(true)}
                  >
                    + Post Homework
                  </button>
                )}
              </div>
            ) : (
              <div className="cb-task-table-wrap">
                <table className="cb-task-table">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}></th>
                      <th>Title</th>
                      <th>Subject</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      {canPost && <th style={{ width: 80 }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHomeworks.map(hw => {
                      const { label, urgent } = getDueLabel(hw.dueDate)
                      const subj = subjects.find(s => s.code === hw.subjectCode)
                      const d = safeParseDate(hw.dueDate)
                      return (
                        <tr key={hw.id}>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{
                              width: 24, height: 24, borderRadius: 6,
                              background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(168,85,247,0.1))',
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem'
                            }}>📋</div>
                          </td>
                          <td className="cb-tt-title">
                            {hw.title}
                            {hw.description && <div style={{ fontSize: '0.75rem', color: 'var(--cb-text-soft)', marginTop: 2, fontWeight: 400 }}>{hw.description}</div>}
                          </td>
                          <td className="cb-tt-subj">{subj?.name ?? hw.subjectCode}</td>
                          <td className="cb-tt-date">
                            <span style={{ color: urgent ? '#ef4444' : 'inherit', fontWeight: urgent ? 600 : 400 }}>
                              {d ? format(d, 'MMM d') : 'No Date'}
                            </span>
                          </td>
                          <td>
                            <span className="cb-tt-priority" style={{ background: urgent ? '#ef444422' : 'rgba(0,0,0,0.05)', color: urgent ? '#ef4444' : 'var(--cb-text-soft)' }}>
                              {label}
                            </span>
                          </td>
                          {canPost && (
                            <td>
                              <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => void deleteHomework(hw.id)}>
                                Delete
                              </button>
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ─── REMINDERS TAB ─── */}
        {activeTab === 'reminders' && (
          <>
            {showReminderForm && (
              <form className="cb-subject-form" onSubmit={handleRemSubmit}>
                <div className="cb-subject-form__title">Add Submission Reminder</div>
                <div className="cb-subject-form__grid">
                  <div className="cb-form-group">
                    <label>Title</label>
                    <input className="cb-input" required value={remForm.title}
                      onChange={e => setRemForm(f => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div className="cb-form-group">
                    <label>Subject</label>
                    <select className="cb-input" required value={remForm.subjectCode}
                      onChange={e => setRemForm(f => ({ ...f, subjectCode: e.target.value }))}>
                      <option value="" disabled>Select Subject</option>
                      {subjects.map(s => <option key={s.id} value={s.code}>{s.code} – {s.name}</option>)}
                    </select>
                  </div>
                  <div className="cb-form-group">
                    <label>Due Date</label>
                    <input className="cb-input" type="date" required value={remForm.dueDate}
                      onChange={e => setRemForm(f => ({ ...f, dueDate: e.target.value }))} />
                  </div>
                  <div className="cb-form-group">
                    <label>Platform (e.g. Google Classroom)</label>
                    <input className="cb-input" required value={remForm.platform}
                      onChange={e => setRemForm(f => ({ ...f, platform: e.target.value }))} />
                  </div>
                  <div className="cb-form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Link (optional)</label>
                    <input className="cb-input" type="url" value={remForm.link}
                      onChange={e => setRemForm(f => ({ ...f, link: e.target.value }))} />
                  </div>
                </div>
                <div className="cb-subject-form__actions">
                  <button type="button" className="cb-btn cb-btn--secondary" onClick={() => setShowReminderForm(false)}>Cancel</button>
                  <button type="submit" className="cb-btn cb-btn--charcoal" disabled={saving}>{saving ? 'Adding…' : 'Add'}</button>
                </div>
              </form>
            )}

            {loading ? (
              <div className="cb-loading-state">Loading reminders…</div>
            ) : reminders.length === 0 ? (
              <div className="cb-empty-state cb-empty-state--content">
                <div className="cb-empty-state__icon-badge">⏰</div>
                <div className="cb-empty-state__text">No submission reminders yet</div>
                <div className="cb-empty-state__sub">Add submission links so everyone knows where to submit.</div>
                {canPost && (
                  <button
                    className="cb-btn cb-btn--charcoal-ghost"
                    style={{ marginTop: 16 }}
                    onClick={() => setShowReminderForm(true)}
                  >
                    + Add Reminder
                  </button>
                )}
              </div>
            ) : (
              <div className="cb-task-table-wrap">
                <table className="cb-task-table">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}></th>
                      <th>Title</th>
                      <th>Platform / Subject</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reminders.map(rem => {
                      const { label, urgent } = getDueLabel(rem.dueDate)
                      const subj = subjects.find(s => s.code === rem.subjectCode)
                      const d = safeParseDate(rem.dueDate)
                      return (
                        <tr key={rem.id}>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{
                              width: 24, height: 24, borderRadius: 6,
                              background: 'rgba(245, 158, 11, 0.1)',
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem'
                            }}>⏰</div>
                          </td>
                          <td className="cb-tt-title">{rem.title}</td>
                          <td className="cb-tt-subj">
                            {rem.platform}
                            <div style={{ fontSize: '0.7rem', color: 'var(--cb-text-soft)', marginTop: 2, fontWeight: 500 }}>{subj?.name ?? rem.subjectCode}</div>
                          </td>
                          <td className="cb-tt-date">
                            <span style={{ color: urgent ? '#ef4444' : 'inherit', fontWeight: urgent ? 600 : 400 }}>
                              {d ? format(d, 'MMM d') : 'No Date'}
                            </span>
                          </td>
                          <td>
                            <span className="cb-tt-priority" style={{ background: urgent ? '#ef444422' : 'rgba(0,0,0,0.05)', color: urgent ? '#ef4444' : 'var(--cb-text-soft)' }}>
                              {label}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              {rem.link && (
                                <a href={rem.link} target="_blank" rel="noreferrer" className="cb-btn cb-btn--secondary cb-btn--sm" style={{ textDecoration: 'none' }}>
                                  Open Link ↗
                                </a>
                              )}
                              {canPost && (
                                <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => void deleteReminder(rem.id)}>
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
