import React, { useEffect, useState } from 'react'
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy, updateDoc } from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { useApp } from '../context/useApp'
import { useRole } from '../hooks/useRole'
import { format, parseISO } from 'date-fns'

interface Announcement {
  id: string
  title: string
  body: string
  pinned: boolean
  authorName: string
  authorRole: string
  createdAt: any
}

const emptyForm = { title: '', body: '', pinned: false }

export function Announcements() {
  const { activeBlockId, userName, role } = useApp()
  const { canPost } = useRole()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<'All' | 'Pinned'>('All')

  useEffect(() => {
    if (!activeBlockId) { setLoading(false); return }
    const db = getDb()
    const q = query(collection(db, 'blocks', activeBlockId, 'announcements'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      setAnnouncements(snap.docs.map(d => {
        const data = d.data()
        return {
          ...data,
          id: d.id,
          // Handle missing/pending timestamps locally
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString()
        } as Announcement
      }))
      setLoading(false)
    }, () => setLoading(false))
    return () => unsub()
  }, [activeBlockId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBlockId) return
    setSaving(true)
    try {
      await addDoc(collection(getDb(), 'blocks', activeBlockId, 'announcements'), {
        ...form,
        authorName: userName,
        authorRole: role ?? 'member',
        createdAt: serverTimestamp()
      })
      setShowForm(false)
      setForm(emptyForm)
    } catch (err) {
      console.error(err)
      alert('Failed to post announcement.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!activeBlockId || !confirm('Delete this announcement?')) return
    await deleteDoc(doc(getDb(), 'blocks', activeBlockId, 'announcements', id))
  }

  const togglePin = async (id: string, currentPin: boolean) => {
    if (!activeBlockId) return
    await updateDoc(doc(getDb(), 'blocks', activeBlockId, 'announcements', id), {
      pinned: !currentPin
    })
  }

  // Sort: pinned first, then by date
  const sorted = [...announcements].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const filtered = filter === 'All' ? sorted : sorted.filter(a => a.pinned)

  return (
    <div className="cb-page" style={{ maxWidth: 760 }}>
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          <span className="cb-count-badge">{announcements.length} update{announcements.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="cb-topbar__right">
          {canPost && !showForm && (
            <button className="cb-btn cb-btn--primary" onClick={() => setShowForm(true)}>+ Post Update</button>
          )}
        </div>
      </div>

      <div className="cb-page-content">
        {showForm && canPost && (
          <form className="cb-subject-form" onSubmit={handleSubmit}>
            <div className="cb-subject-form__title">New Announcement</div>
            <div className="cb-subject-form__grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="cb-form-group">
                <label>Title</label>
                <input className="cb-input" required value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label>Message</label>
                <textarea className="cb-input" required rows={4} value={form.body}
                  onChange={e => setForm(f => ({ ...f, body: e.target.value }))} />
              </div>
              <div className="cb-form-group">
                <label className="cb-check-label" style={{ alignItems: 'center', margin: '4px 0' }}>
                  <input type="checkbox" checked={form.pinned} onChange={e => setForm(f => ({ ...f, pinned: e.target.checked }))} />
                  <span>Pin this announcement to the top</span>
                </label>
              </div>
            </div>
            <div className="cb-subject-form__actions">
              <button type="button" className="cb-btn cb-btn--secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="cb-btn cb-btn--primary" disabled={saving}>
                {saving ? 'Posting…' : 'Post Announcement'}
              </button>
            </div>
          </form>
        )}

        {!loading && announcements.length > 0 && (
          <div className="cb-filter-pills">
            <button className={`cb-filter-pill${filter === 'All' ? ' is-active' : ''}`} onClick={() => setFilter('All')}>
              All Updates
            </button>
            <button className={`cb-filter-pill${filter === 'Pinned' ? ' is-active' : ''}`} onClick={() => setFilter('Pinned')}>
              📌 Pinned
            </button>
          </div>
        )}

        {loading ? (
          <div className="cb-loading-state">Loading announcements…</div>
        ) : filtered.length === 0 ? (
          <div className="cb-empty-state">
            <div className="cb-empty-state__icon">📢</div>
            <div className="cb-empty-state__text">No announcements yet.</div>
            <div className="cb-empty-state__sub">Important block updates will appear here.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filtered.map(ann => (
              <div key={ann.id} className="cb-glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: '50%',
                      background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.15))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem'
                    }}>
                      {ann.authorName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ color: 'var(--cb-heading)', fontSize: '0.95rem' }}>{ann.authorName}</strong>
                        <span className={`cb-role-badge cb-role-badge--${ann.authorRole}`} style={{ fontSize: '0.6rem', padding: '2px 6px' }}>
                          {ann.authorRole}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--cb-text-soft)', marginTop: 2 }}>
                        {format(parseISO(ann.createdAt), 'MMM d, yyyy · h:mm a')}
                      </div>
                    </div>
                  </div>
                  {ann.pinned && (
                    <div style={{ color: '#f59e0b', fontSize: '1.2rem', title: 'Pinned' }}>📌</div>
                  )}
                </div>

                <div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: 'var(--cb-heading)', fontWeight: 600 }}>{ann.title}</h3>
                  <div style={{ 
                    fontSize: '0.9rem', color: 'var(--cb-text)', lineHeight: 1.6, whiteSpace: 'pre-wrap' 
                  }}>
                    {ann.body}
                  </div>
                </div>

                {canPost && (
                  <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '16px', marginTop: '4px' }}>
                    <button className="cb-btn cb-btn--secondary cb-btn--sm" onClick={() => void togglePin(ann.id, ann.pinned)}>
                      {ann.pinned ? 'Unpin' : 'Pin to top'}
                    </button>
                    <button className="cb-btn cb-btn--danger cb-btn--sm" onClick={() => void handleDelete(ann.id)}>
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
  )
}
