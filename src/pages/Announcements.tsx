import React, { useEffect, useState, useMemo } from 'react'
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy, updateDoc } from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { useApp } from '../context/useApp'
import { useRole } from '../hooks/useRole'
import { format, parseISO, isThisWeek } from 'date-fns'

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
  const { activeBlockId, userName, role, blockCode } = useApp()
  const { canPost } = useRole()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'All' | 'Pinned' | 'This Week'>('All')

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

  // Derived stats
  const stats = useMemo(() => {
    const pinned = announcements.filter(a => a.pinned).length
    const thisWeek = announcements.filter(a => {
      try { return isThisWeek(parseISO(a.createdAt)) } catch { return false }
    }).length
    return { total: announcements.length, pinned, thisWeek }
  }, [announcements])

  // Sort: pinned first, then by date
  const sorted = useMemo(() => [...announcements].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  }), [announcements])

  const filtered = useMemo(() => {
    if (activeTab === 'Pinned') return sorted.filter(a => a.pinned)
    if (activeTab === 'This Week') return sorted.filter(a => {
      try { return isThisWeek(parseISO(a.createdAt)) } catch { return false }
    })
    return sorted
  }, [sorted, activeTab])

  return (
    <div className="cb-page">

      {/* ── Rich Page Header ── */}
      <div className="cb-hw-header">
        <div className="cb-hw-header__left">
          <div className="cb-hw-header__text">
            <h1 className="cb-hw-title">Announcements</h1>
            <div className="cb-hw-subline">
              <span className="cb-hw-workspace">{blockCode ?? 'Workspace'}</span>
              <span className="cb-hw-chip cb-hw-chip--due">{stats.total} Total</span>
              <span className="cb-hw-chip cb-hw-chip--overdue">{stats.pinned} Pinned</span>
              <span className="cb-hw-chip cb-hw-chip--done">{stats.thisWeek} This Week</span>
            </div>
          </div>
        </div>
        <div className="cb-hw-header__right">
          {canPost && !showForm && (
            <button className="cb-btn cb-btn--charcoal" onClick={() => setShowForm(true)}>
              + New Announcement
            </button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="cb-hw-divider" />

      {/* Tabs */}
      <div className="cb-app-tabs" role="tablist">
        {(['All', 'Pinned', 'This Week'] as const).map(tab => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`cb-app-tabs__btn${activeTab === tab ? ' is-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'All' && '📢'} {tab === 'Pinned' && '📌'} {tab === 'This Week' && '🗓'} {tab}
          </button>
        ))}
      </div>

      <div className="cb-page-content">
        {/* New Announcement Form */}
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
                <label className="cb-check-label" style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
                  <input type="checkbox" checked={form.pinned} onChange={e => setForm(f => ({ ...f, pinned: e.target.checked }))} />
                  <span>Pin this announcement to the top</span>
                </label>
              </div>
            </div>
            <div className="cb-subject-form__actions">
              <button type="button" className="cb-btn cb-btn--secondary" onClick={() => { setShowForm(false); setForm(emptyForm) }}>Cancel</button>
              <button type="submit" className="cb-btn cb-btn--charcoal" disabled={saving}>
                {saving ? 'Posting…' : 'Post Announcement'}
              </button>
            </div>
          </form>
        )}

        {/* List */}
        {loading ? (
          <div className="cb-loading-state">Loading announcements…</div>
        ) : filtered.length === 0 ? (
          <div className="cb-empty-state--content">
            <div className="cb-empty-state__icon-badge">📢</div>
            <div style={{ fontWeight: 600, color: 'var(--cb-heading)', fontSize: '1rem' }}>No announcements yet</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--cb-text-soft)' }}>
              {canPost ? 'Post the first announcement for your block.' : 'Important block updates will appear here.'}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filtered.map(ann => (
              <div
                key={ann.id}
                className="cb-hw-card"
                style={ann.pinned ? { borderLeft: '3px solid #f59e0b' } : {}}
              >
                {/* Author row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                      background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.15))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.05rem', fontWeight: 700, color: 'var(--cb-heading)'
                    }}>
                      {ann.authorName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ color: 'var(--cb-heading)', fontSize: '0.9rem' }}>{ann.authorName}</strong>
                        <span className={`cb-role-badge cb-role-badge--${ann.authorRole}`} style={{ fontSize: '0.6rem', padding: '2px 6px' }}>
                          {ann.authorRole.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--cb-text-soft)', marginTop: 2 }}>
                        {format(parseISO(ann.createdAt), 'MMM d, yyyy · h:mm a')}
                      </div>
                    </div>
                  </div>
                  {ann.pinned && (
                    <div style={{ color: '#f59e0b', fontSize: '1.1rem' }} title="Pinned">📌</div>
                  )}
                </div>

                {/* Content */}
                <h3 style={{ margin: '0 0 6px', fontSize: '1rem', color: 'var(--cb-heading)', fontWeight: 600 }}>{ann.title}</h3>
                <div style={{ fontSize: '0.88rem', color: 'var(--cb-text)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                  {ann.body}
                </div>

                {/* Actions (officers/reps only) */}
                {canPost && (
                  <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '12px', marginTop: '12px' }}>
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
