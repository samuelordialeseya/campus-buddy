import React, { useEffect, useState } from 'react'
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { useApp } from '../context/useApp'
import { useRole } from '../hooks/useRole'

interface Subject {
  id: string
  code: string
  name: string
  professor: string
  units: number
  schedule: string
  room: string
  type: 'lecture' | 'lab'
}

const emptyForm = {
  code: '',
  name: '',
  professor: '',
  units: 3,
  schedule: '',
  room: '',
  type: 'lecture' as 'lecture' | 'lab',
}

export function Subjects() {
  const { activeBlockId, tasks } = useApp()
  const { isRep } = useRole()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    if (!activeBlockId) { setLoading(false); return }
    const db = getDb()
    const q = query(
      collection(db, 'blocks', activeBlockId, 'subjects'),
      orderBy('createdAt', 'asc')
    )
    const unsub = onSnapshot(q, (snap) => {
      setSubjects(snap.docs.map(d => ({ id: d.id, ...d.data() } as Subject)))
      setLoading(false)
    }, () => setLoading(false))
    return () => unsub()
  }, [activeBlockId])

  const openAdd = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (s: Subject) => {
    setForm({ code: s.code, name: s.name, professor: s.professor, units: s.units, schedule: s.schedule, room: s.room, type: s.type })
    setEditingId(s.id)
    setShowForm(true)
  }

  const cancelForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBlockId) return
    setSaving(true)
    try {
      const db = getDb()
      const data = { ...form, units: Number(form.units) }
      if (editingId) {
        await updateDoc(doc(db, 'blocks', activeBlockId, 'subjects', editingId), data)
      } else {
        await addDoc(collection(db, 'blocks', activeBlockId, 'subjects'), { ...data, createdAt: serverTimestamp() })
      }
      cancelForm()
    } catch (err) {
      console.error('Failed to save subject:', err)
      alert('Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!activeBlockId) return
    try {
      await deleteDoc(doc(getDb(), 'blocks', activeBlockId, 'subjects', id))
      setDeleteConfirm(null)
    } catch (err) {
      console.error('Failed to delete subject:', err)
      alert('Failed to delete. Please try again.')
    }
  }

  return (
    <div className="cb-page">
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          <span className="cb-count-badge">{subjects.length} class{subjects.length !== 1 ? 'es' : ''}</span>
        </div>
        <div className="cb-topbar__right">
          {isRep && !showForm && (
            <button className="cb-btn cb-btn--primary" onClick={openAdd}>+ Add Subject</button>
          )}
        </div>
      </div>

      <div className="cb-page-content">
        {/* Form Modal / Inline Form */}
        {showForm && (
          <form className="cb-subject-form" onSubmit={handleSubmit}>
            <div className="cb-subject-form__title">{editingId ? 'Edit Subject' : 'New Subject'}</div>
            <div className="cb-subject-form__grid">
              <div className="cb-form-group">
                <label>Course Code</label>
                <input className="cb-input" required placeholder="e.g. CSIT211" value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value }))} />
              </div>
              <div className="cb-form-group" style={{ gridColumn: 'span 2' }}>
                <label>Subject Name</label>
                <input className="cb-input" required placeholder="e.g. Data Structures" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="cb-form-group" style={{ gridColumn: 'span 2' }}>
                <label>Professor / Instructor</label>
                <input className="cb-input" required placeholder="e.g. Dr. Ada Lovelace" value={form.professor}
                  onChange={e => setForm(f => ({ ...f, professor: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label>Units</label>
                <input className="cb-input" type="number" min={1} max={6} required value={form.units}
                  onChange={e => setForm(f => ({ ...f, units: Number(e.target.value) }))} />
              </div>
              <div className="cb-form-group">
                <label>Schedule</label>
                <input className="cb-input" required placeholder="e.g. MWF 10:00–11:00 AM" value={form.schedule}
                  onChange={e => setForm(f => ({ ...f, schedule: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label>Room</label>
                <input className="cb-input" required placeholder="e.g. Lab 3, 3rd Floor" value={form.room}
                  onChange={e => setForm(f => ({ ...f, room: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label>Type</label>
                <select className="cb-input" value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value as 'lecture' | 'lab' }))}>
                  <option value="lecture">Lecture</option>
                  <option value="lab">Lab</option>
                </select>
              </div>
            </div>
            <div className="cb-subject-form__actions">
              <button type="button" className="cb-btn cb-btn--secondary" onClick={cancelForm}>Cancel</button>
              <button type="submit" className="cb-btn cb-btn--primary" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Subject'}
              </button>
            </div>
          </form>
        )}

        {/* Subject List */}
        {loading ? (
          <div className="cb-loading-state">Loading subjects…</div>
        ) : subjects.length === 0 ? (
          <div className="cb-empty-state">
            <div className="cb-empty-state__icon">📚</div>
            <div className="cb-empty-state__text">No subjects added yet.</div>
            {isRep && <div className="cb-empty-state__sub">Click "Add Subject" to get started.</div>}
          </div>
        ) : (
          <div className="cb-cards-grid">
            {subjects.map(s => {
              // Count open tasks for this subject
              const openTasks = tasks.filter(t => t.subjectId === s.id && t.status === 'todo').length

              return (
                <div key={s.id} className="cb-glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <div style={{ 
                        width: 4, height: 32, borderRadius: 2, 
                        background: s.type === 'lecture' ? '#6366f1' : '#f59e0b'
                      }} />
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--cb-heading)', margin: 0 }}>{s.code}</h3>
                        <div style={{ fontSize: '0.8rem', color: 'var(--cb-text-soft)', marginTop: 2 }}>{s.name}</div>
                      </div>
                    </div>
                    {openTasks > 0 && (
                      <span className="cb-badge cb-badge--neutral" style={{ background: '#ef444422', color: '#ef4444', border: '1px solid #ef444433' }}>
                        {openTasks} open task{openTasks !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.8rem', color: 'var(--cb-text)', background: 'rgba(0,0,0,0.02)', padding: '12px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}><span style={{ opacity: 0.5 }}>👤</span> {s.professor}</div>
                    <div style={{ display: 'flex', gap: '6px' }}><span style={{ opacity: 0.5 }}>📚</span> {s.units} units</div>
                    <div style={{ display: 'flex', gap: '6px' }}><span style={{ opacity: 0.5 }}>🕐</span> {s.schedule}</div>
                    <div style={{ display: 'flex', gap: '6px' }}><span style={{ opacity: 0.5 }}>📍</span> {s.room}</div>
                  </div>

                  {isRep && (
                    <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '12px', marginTop: 'auto' }}>
                      {deleteConfirm === s.id ? (
                        <>
                          <span style={{ fontSize: '0.8rem', color: '#ef4444', alignSelf: 'center', marginRight: 'auto' }}>Delete?</span>
                          <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => void handleDelete(s.id)}>Yes</button>
                          <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => setDeleteConfirm(null)}>No</button>
                        </>
                      ) : (
                        <>
                          <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => openEdit(s)}>Edit</button>
                          <button className="cb-btn cb-btn--ghost cb-btn--sm" style={{ color: '#ef4444' }} onClick={() => setDeleteConfirm(s.id)}>Delete</button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
