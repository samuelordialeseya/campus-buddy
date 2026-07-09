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
  const { activeBlockId } = useApp()
  const { isRep } = useRole()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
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
    } catch (err) {
      console.error('Failed to delete subject:', err)
      alert('Failed to delete. Please try again.')
    } finally {
      setDeleteConfirm(null)
    }
  }

  return (
    <div className="cb-page cb-subjects-page">
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          <h1 className="cb-page-title">Subjects</h1>
          <span className="cb-badge cb-badge--neutral">{subjects.length} subject{subjects.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="cb-topbar__right">
          {isRep && !showForm && (
            <button className="cb-btn cb-btn--primary" onClick={openAdd}>+ Add Subject</button>
          )}
        </div>
      </div>

      <div className="cb-page-content">
        {/* Add/Edit Form */}
        {showForm && isRep && (
          <form className="cb-subject-form" onSubmit={handleSubmit}>
            <div className="cb-subject-form__title">
              {editingId ? 'Edit Subject' : 'Add New Subject'}
            </div>
            <div className="cb-subject-form__grid">
              <div className="cb-form-group">
                <label>Subject Code</label>
                <input className="cb-input" required placeholder="e.g. CSIT211" value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
              </div>
              <div className="cb-form-group">
                <label>Subject Name</label>
                <input className="cb-input" required placeholder="e.g. Data Structures" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label>Professor</label>
                <input className="cb-input" required placeholder="e.g. Prof. Santos" value={form.professor}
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
          <div className="cb-subjects-grid">
            {subjects.map(s => (
              <div key={s.id} className={`cb-subject-card cb-subject-card--${s.type}`}>
                <div className="cb-subject-card__header">
                  <div>
                    <div className="cb-subject-card__code">{s.code}</div>
                    <span className={`cb-type-badge cb-type-badge--${s.type}`}>{s.type}</span>
                  </div>
                  <div className="cb-subject-card__units">{s.units} <span>units</span></div>
                </div>
                <div className="cb-subject-card__name">{s.name}</div>
                <div className="cb-subject-card__details">
                  <div className="cb-subject-card__detail">👤 {s.professor}</div>
                  <div className="cb-subject-card__detail">🕐 {s.schedule}</div>
                  <div className="cb-subject-card__detail">📍 {s.room}</div>
                </div>
                {isRep && (
                  <div className="cb-subject-card__actions">
                    {deleteConfirm === s.id ? (
                      <>
                        <span className="cb-subject-card__confirm-text">Delete?</span>
                        <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => void handleDelete(s.id)}>Yes</button>
                        <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => setDeleteConfirm(null)}>No</button>
                      </>
                    ) : (
                      <>
                        <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => openEdit(s)}>Edit</button>
                        <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => setDeleteConfirm(s.id)}>Delete</button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
