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

interface CurriculumEntry {
  id: string
  yearLevel: number
  semester: number
  subjectCode: string
  subjectName: string
  units: number
  type: 'core' | 'elective' | 'GE' | 'professional'
}

const emptyForm = {
  yearLevel: 1,
  semester: 1,
  subjectCode: '',
  subjectName: '',
  units: 3,
  type: 'core' as const,
}

export function Curriculum() {
  const { activeBlockId } = useApp()
  const { isRep } = useRole()
  const [entries, setEntries] = useState<CurriculumEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    if (!activeBlockId) { setLoading(false); return }
    const db = getDb()
    const q = query(
      collection(db, 'blocks', activeBlockId, 'curriculum'),
      orderBy('createdAt', 'asc')
    )
    const unsub = onSnapshot(q, (snap) => {
      setEntries(snap.docs.map(d => ({ id: d.id, ...d.data() } as CurriculumEntry)))
      setLoading(false)
    }, () => setLoading(false))
    return () => unsub()
  }, [activeBlockId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBlockId) return
    setSaving(true)
    try {
      const db = getDb()
      const data = { ...form, yearLevel: Number(form.yearLevel), semester: Number(form.semester), units: Number(form.units) }
      await addDoc(collection(db, 'blocks', activeBlockId, 'curriculum'), { ...data, createdAt: serverTimestamp() })
      setShowForm(false)
      setForm(emptyForm)
    } catch (err) {
      console.error('Failed to save curriculum entry:', err)
      alert('Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!activeBlockId) return
    try {
      await deleteDoc(doc(getDb(), 'blocks', activeBlockId, 'curriculum', id))
    } catch (err) {
      console.error('Failed to delete curriculum entry:', err)
      alert('Failed to delete. Please try again.')
    } finally {
      setDeleteConfirm(null)
    }
  }

  // Group entries by Year Level and Semester
  const grouped = entries.reduce((acc, entry) => {
    if (!acc[entry.yearLevel]) acc[entry.yearLevel] = { 1: [], 2: [] }
    if (!acc[entry.yearLevel][entry.semester]) acc[entry.yearLevel][entry.semester] = []
    acc[entry.yearLevel][entry.semester].push(entry)
    return acc
  }, {} as Record<number, Record<number, CurriculumEntry[]>>)

  const years = Object.keys(grouped).map(Number).sort((a, b) => a - b)

  return (
    <div className="cb-page cb-curriculum-page">
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          <h1 className="cb-page-title">Curriculum</h1>
          <span className="cb-badge cb-badge--neutral">{entries.length} course{entries.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="cb-topbar__right">
          {isRep && !showForm && (
            <button className="cb-btn cb-btn--primary" onClick={() => setShowForm(true)}>+ Add Course</button>
          )}
        </div>
      </div>

      <div className="cb-page-content">
        {showForm && isRep && (
          <form className="cb-subject-form" onSubmit={handleSubmit}>
            <div className="cb-subject-form__title">Add Curriculum Course</div>
            <div className="cb-subject-form__grid">
              <div className="cb-form-group">
                <label>Year Level</label>
                <select className="cb-input" value={form.yearLevel} onChange={e => setForm(f => ({ ...f, yearLevel: Number(e.target.value) }))}>
                  {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
              <div className="cb-form-group">
                <label>Semester</label>
                <select className="cb-input" value={form.semester} onChange={e => setForm(f => ({ ...f, semester: Number(e.target.value) }))}>
                  <option value={1}>1st Semester</option>
                  <option value={2}>2nd Semester</option>
                  <option value={3}>Summer</option>
                </select>
              </div>
              <div className="cb-form-group">
                <label>Subject Code</label>
                <input className="cb-input" required placeholder="e.g. CS101" value={form.subjectCode}
                  onChange={e => setForm(f => ({ ...f, subjectCode: e.target.value.toUpperCase() }))} />
              </div>
              <div className="cb-form-group">
                <label>Subject Name</label>
                <input className="cb-input" required placeholder="e.g. Intro to Computing" value={form.subjectName}
                  onChange={e => setForm(f => ({ ...f, subjectName: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label>Units</label>
                <input className="cb-input" type="number" min={1} max={6} required value={form.units}
                  onChange={e => setForm(f => ({ ...f, units: Number(e.target.value) }))} />
              </div>
              <div className="cb-form-group">
                <label>Type</label>
                <select className="cb-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))}>
                  <option value="core">Core</option>
                  <option value="elective">Elective</option>
                  <option value="GE">GE</option>
                  <option value="professional">Professional</option>
                </select>
              </div>
            </div>
            <div className="cb-subject-form__actions">
              <button type="button" className="cb-btn cb-btn--secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="cb-btn cb-btn--primary" disabled={saving}>
                {saving ? 'Adding…' : 'Add Course'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="cb-loading-state">Loading curriculum…</div>
        ) : entries.length === 0 ? (
          <div className="cb-empty-state">
            <div className="cb-empty-state__icon">🗺</div>
            <div className="cb-empty-state__text">No curriculum courses added yet.</div>
            {isRep && <div className="cb-empty-state__sub">Click "Add Course" to start building your roadmap.</div>}
          </div>
        ) : (
          <div className="cb-curriculum-list">
            {years.map(year => (
              <div key={year} className="cb-curriculum-year">
                <h2 className="cb-curriculum-year__title">Year {year}</h2>
                <div className="cb-curriculum-year__semesters">
                  {[1, 2, 3].map(sem => {
                    const courses = grouped[year][sem]
                    if (!courses || courses.length === 0) return null
                    return (
                      <div key={sem} className="cb-curriculum-sem">
                        <h3 className="cb-curriculum-sem__title">
                          {sem === 1 ? '1st Semester' : sem === 2 ? '2nd Semester' : 'Summer'}
                        </h3>
                        <div className="cb-curriculum-sem__courses">
                          {courses.map(c => (
                            <div key={c.id} className="cb-curriculum-card">
                              <div className="cb-curriculum-card__main">
                                <div className="cb-curriculum-card__header">
                                  <span className="cb-curriculum-card__code">{c.subjectCode}</span>
                                  <span className={`cb-curriculum-badge cb-curriculum-badge--${c.type}`}>{c.type}</span>
                                </div>
                                <div className="cb-curriculum-card__name">{c.subjectName}</div>
                                <div className="cb-curriculum-card__units">{c.units} units</div>
                              </div>
                              {isRep && (
                                <div className="cb-curriculum-card__actions">
                                  {deleteConfirm === c.id ? (
                                    <>
                                      <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => void handleDelete(c.id)}>Delete</button>
                                      <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                                    </>
                                  ) : (
                                    <button className="cb-curriculum-delete-btn" onClick={() => setDeleteConfirm(c.id)} title="Delete Course">
                                      ×
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
