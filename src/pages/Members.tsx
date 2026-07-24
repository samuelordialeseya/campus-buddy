import React, { useEffect, useState, useMemo } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  query,
  updateDoc,
} from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { useApp } from '../context/useApp'
import { useRole } from '../hooks/useRole'

interface Member {
  uid: string
  displayName: string
  email: string
  role: 'rep' | 'officer' | 'member'
  joinedAt: string
}

const roleWeights = { rep: 0, officer: 1, member: 2 }

export function Members() {
  const { activeBlockId, blockCode } = useApp()
  const { isRep } = useRole()
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'All' | 'Officers' | 'Members'>('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!activeBlockId) { setMembers([]); setLoading(false); return }

    const unsub = onSnapshot(
      query(collection(getDb(), 'blocks', activeBlockId, 'members')),
      (snap) => {
        const loaded: Member[] = snap.docs.map((d) => {
          const data = d.data()
          return {
            uid: data.uid,
            displayName: data.displayName || 'Unknown',
            email: data.email || '',
            role: (data.role as Member['role']) || 'member',
            joinedAt: data.joinedAt || '',
          }
        })
        loaded.sort((a, b) => {
          if (roleWeights[a.role] !== roleWeights[b.role]) return roleWeights[a.role] - roleWeights[b.role]
          return a.displayName.localeCompare(b.displayName)
        })
        setMembers(loaded)
        setLoading(false)
      },
      (err) => { console.error('Error fetching members:', err); setLoading(false) }
    )
    return () => unsub()
  }, [activeBlockId])

  const handleRoleChange = async (targetUid: string, newRole: Member['role']) => {
    if (!activeBlockId || !isRep) return
    setOpenDropdownId(null)
    try {
      await updateDoc(doc(getDb(), 'blocks', activeBlockId, 'members', targetUid), { role: newRole })
    } catch (err) {
      console.error('Failed to change role:', err)
      alert('Failed to update role. Please try again.')
    }
  }

  // Stats
  const stats = useMemo(() => ({
    total: members.length,
    officers: members.filter(m => m.role === 'officer' || m.role === 'rep').length,
    regular: members.filter(m => m.role === 'member').length,
  }), [members])

  // Tab filter + search
  const filtered = useMemo(() => {
    let list = members
    if (activeTab === 'Officers') list = list.filter(m => m.role === 'rep' || m.role === 'officer')
    if (activeTab === 'Members') list = list.filter(m => m.role === 'member')
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(m =>
        m.displayName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
      )
    }
    return list
  }, [members, activeTab, search])

  return (
    <div className="cb-page">

      {/* ── Rich Page Header ── */}
      <div className="cb-hw-header">
        <div className="cb-hw-header__left">
          <div className="cb-hw-header__text">
            <h1 className="cb-hw-title">Members</h1>
            <div className="cb-hw-subline">
              <span className="cb-hw-workspace">{blockCode ?? 'Workspace'}</span>
              <span className="cb-hw-chip cb-hw-chip--due">{stats.total} Total</span>
              <span className="cb-hw-chip cb-hw-chip--overdue">{stats.officers} Officers</span>
              <span className="cb-hw-chip cb-hw-chip--done">{stats.regular} Members</span>
            </div>
          </div>
        </div>
        <div className="cb-hw-header__right">
          {isRep && (
            <button
              className="cb-btn cb-btn--charcoal"
              onClick={() => { setEditMode(!editMode); setOpenDropdownId(null) }}
            >
              {editMode ? '✓ Done Editing' : 'Manage Roles'}
            </button>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="cb-hw-divider" />

      {/* Tabs */}
      <div className="cb-app-tabs" role="tablist">
        {(['All', 'Officers', 'Members'] as const).map(tab => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`cb-app-tabs__btn${activeTab === tab ? ' is-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'All' && '👥'} {tab === 'Officers' && '⭐'} {tab === 'Members' && '🎓'} {tab}
          </button>
        ))}
      </div>

      {/* Search bar */}
      <div style={{ padding: '12px 36px 0' }}>
        <input
          className="cb-input"
          type="search"
          placeholder="Search by name, email, or role…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 360, fontSize: '0.85rem' }}
        />
      </div>

      <div className="cb-page-content">
        {loading ? (
          <div className="cb-loading-state">Loading members…</div>
        ) : filtered.length === 0 ? (
          <div className="cb-empty-state--content">
            <div className="cb-empty-state__icon-badge">👥</div>
            <div style={{ fontWeight: 600, color: 'var(--cb-heading)', fontSize: '1rem' }}>
              {search ? 'No results found' : 'No members yet'}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--cb-text-soft)' }}>
              {search ? 'Try a different search term.' : 'Share the join code to invite your block.'}
            </div>
          </div>
        ) : (
          <div className="cb-cards-grid">
            {filtered.map((m) => {
              const canEditThisUser = editMode && isRep && m.role !== 'rep'
              const isDropdownOpen = openDropdownId === m.uid

              return (
                <div
                  key={m.uid}
                  className={`cb-glass-card ${canEditThisUser ? 'cb-member-card--editable' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}
                >
                  {/* Avatar */}
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%', overflow: 'hidden',
                    border: '2px solid rgba(255,255,255,0.8)', flexShrink: 0,
                    background: 'rgba(0,0,0,0.05)'
                  }}>
                    <img
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.displayName)}`}
                      alt={m.displayName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  {/* Name + email */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '0.95rem', fontWeight: 600, color: 'var(--cb-heading)',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 2
                    }}>
                      {m.displayName}
                    </div>
                    {m.email && (
                      <div style={{
                        fontSize: '0.75rem', color: 'var(--cb-text-soft)',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                      }}>
                        {m.email}
                      </div>
                    )}
                  </div>

                  {/* Role badge / editable dropdown */}
                  <div className="cb-member-card__role">
                    {canEditThisUser ? (
                      <div className="cb-role-dropdown-container">
                        <button
                          className={`cb-role-badge cb-role-badge--${m.role} cb-role-badge--interactive`}
                          onClick={() => setOpenDropdownId(isDropdownOpen ? null : m.uid)}
                        >
                          {m.role} ▾
                        </button>
                        {isDropdownOpen && (
                          <div
                            className="cb-role-dropdown-menu"
                            style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
                          >
                            <button style={{ color: 'var(--cb-text)' }} onClick={() => void handleRoleChange(m.uid, 'officer')}>Make Officer</button>
                            <button style={{ color: 'var(--cb-text)' }} onClick={() => void handleRoleChange(m.uid, 'member')}>Make Member</button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className={`cb-role-badge cb-role-badge--${m.role}`}>
                        {m.role}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
