import React, { useEffect, useState } from 'react'
import { format } from 'date-fns'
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

interface ResourceFile {
  id: string
  title: string
  url: string
  subjectCode: string
  uploadedBy: string
  uploadedAt: any
}

const emptyForm = { title: '', url: '', subjectCode: '' }

export function Files() {
  const { activeBlockId, subjects, userName } = useApp()
  const { canPost } = useRole()
  const [files, setFiles] = useState<ResourceFile[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [filterSubject, setFilterSubject] = useState<string>('All')

  useEffect(() => {
    if (!activeBlockId) { setLoading(false); return }
    const db = getDb()
    const q = query(collection(db, 'blocks', activeBlockId, 'files'), orderBy('uploadedAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      setFiles(snap.docs.map(d => ({ id: d.id, ...d.data() } as ResourceFile)))
      setLoading(false)
    }, () => setLoading(false))
    return () => unsub()
  }, [activeBlockId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBlockId) return
    setSaving(true)
    try {
      await addDoc(collection(getDb(), 'blocks', activeBlockId, 'files'), {
        ...form,
        type: 'link',
        uploadedBy: userName,
        uploadedAt: serverTimestamp()
      })
      setShowForm(false)
      setForm(emptyForm)
    } catch (err) {
      console.error(err)
      alert('Failed to add resource.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!activeBlockId || !confirm('Delete this resource?')) return
    await deleteDoc(doc(getDb(), 'blocks', activeBlockId, 'files', id))
  }

  const subjectCodes = Array.from(new Set(files.map(f => f.subjectCode))).filter(Boolean)
  const filteredFiles = filterSubject === 'All' ? files : files.filter(f => f.subjectCode === filterSubject)

  return (
    <div className="cb-page">
      {/* Header */}
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          {!loading && (
            <span className="cb-count-badge">{files.length} file{files.length !== 1 ? 's' : ''}</span>
          )}
        </div>
        <div className="cb-topbar__right">
          {canPost && !showForm && (
            <button className="cb-btn cb-btn--primary" onClick={() => setShowForm(true)}>+ Add Resource</button>
          )}
        </div>
      </div>

      <div className="cb-page-content">
        {/* Add Form */}
        {showForm && canPost && (
          <form className="cb-subject-form" onSubmit={handleSubmit}>
            <div className="cb-subject-form__title">Add Resource Link</div>
            <div className="cb-subject-form__grid">
              <div className="cb-form-group">
                <label>Title</label>
                <input className="cb-input" required placeholder="e.g. Midterm Reviewer" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label>Subject</label>
                <select className="cb-input" required value={form.subjectCode}
                  onChange={e => setForm(f => ({ ...f, subjectCode: e.target.value }))}>
                  <option value="" disabled>Select Subject</option>
                  {subjects.map(s => <option key={s.id} value={s.code}>{s.code} – {s.name}</option>)}
                </select>
              </div>
              <div className="cb-form-group" style={{ gridColumn: '1 / -1' }}>
                <label>URL (Google Drive, Docs, etc.)</label>
                <input className="cb-input" type="url" required placeholder="https://…" value={form.url}
                  onChange={e => setForm(f => ({ ...f, url: e.target.value }))} />
              </div>
            </div>
            <div className="cb-subject-form__actions">
              <button type="button" className="cb-btn cb-btn--secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="cb-btn cb-btn--primary" disabled={saving}>
                {saving ? 'Saving…' : 'Add Resource'}
              </button>
            </div>
          </form>
        )}

        {/* Filter Pills */}
        {!loading && files.length > 0 && (
          <div className="cb-filter-pills">
            <button
              className={`cb-filter-pill${filterSubject === 'All' ? ' is-active' : ''}`}
              onClick={() => setFilterSubject('All')}
            >
              All Subjects
            </button>
            {subjectCodes.map(code => (
              <button
                key={code}
                className={`cb-filter-pill${filterSubject === code ? ' is-active' : ''}`}
                onClick={() => setFilterSubject(code)}
              >
                {code}
              </button>
            ))}
          </div>
        )}

        {/* File Grid */}
        {loading ? (
          <div className="cb-loading-state">Loading resources…</div>
        ) : filteredFiles.length === 0 ? (
          <div className="cb-empty-state">
            <div className="cb-empty-state__icon">📁</div>
            <div className="cb-empty-state__text">No resources found.</div>
            <div className="cb-empty-state__sub">Share study materials, notes, and review files here.</div>
          </div>
        ) : (
          <div className="cb-task-table-wrap">
            <table className="cb-task-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Name</th>
                  <th>Subject</th>
                  <th>Uploaded By</th>
                  <th>Date</th>
                  <th style={{ width: 80 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map(f => (
                  <tr key={f.id}>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: 6,
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(168,85,247,0.1))',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem'
                      }}>🔗</div>
                    </td>
                    <td className="cb-tt-title">{f.title}</td>
                    <td className="cb-tt-subj">{f.subjectCode}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--cb-text)' }}>{f.uploadedBy}</td>
                    <td className="cb-tt-date">
                      {f.uploadedAt?.toDate ? format(f.uploadedAt.toDate(), 'MMM d, yyyy') : 'Just now'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <a href={f.url} target="_blank" rel="noreferrer" className="cb-btn cb-btn--secondary cb-btn--sm" style={{ textDecoration: 'none' }}>
                          Open ↗
                        </a>
                        {canPost && (
                          <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => void handleDelete(f.id)}>
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
