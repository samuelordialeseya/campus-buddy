import React, { useEffect, useState } from 'react'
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
  const { isRep, role: currentUserRole } = useRole()
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null)

  useEffect(() => {
    if (!activeBlockId) {
      setMembers([])
      setLoading(false)
      return
    }

    const db = getDb()
    const membersRef = collection(db, 'blocks', activeBlockId, 'members')
    const q = query(membersRef)

    const unsub = onSnapshot(
      q,
      (snap) => {
        const loaded: Member[] = snap.docs.map((doc) => {
          const d = doc.data()
          return {
            uid: d.uid,
            displayName: d.displayName || 'Unknown',
            email: d.email || '',
            role: (d.role as Member['role']) || 'member',
            joinedAt: d.joinedAt || '',
          }
        })
        
        // Sort by role (rep > officer > member), then by name
        loaded.sort((a, b) => {
          if (roleWeights[a.role] !== roleWeights[b.role]) {
            return roleWeights[a.role] - roleWeights[b.role]
          }
          return a.displayName.localeCompare(b.displayName)
        })

        setMembers(loaded)
        setLoading(false)
      },
      (error) => {
        console.error('Error fetching members:', error)
        setLoading(false)
      }
    )

    return () => unsub()
  }, [activeBlockId])

  const handleRoleChange = async (targetUid: string, newRole: Member['role']) => {
    if (!activeBlockId || !isRep) return
    setOpenDropdownId(null)
    
    try {
      const db = getDb()
      await updateDoc(doc(db, 'blocks', activeBlockId, 'members', targetUid), {
        role: newRole
      })
    } catch (err) {
      console.error('Failed to change role:', err)
      alert('Failed to update role. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="cb-page" aria-live="polite">
        <div className="cb-topbar">
          <div className="cb-topbar__left">
            <span className="cb-count-badge">Loading…</span>
          </div>
        </div>
        <div className="cb-page-content">
          <div className="cb-loading-state">Loading members…</div>
        </div>
      </div>
    )
  }

  return (
    <div className="cb-page cb-members-page">
      <div className="cb-topbar">
        <div className="cb-topbar__left">
          {!loading && (
            <span className="cb-count-badge">{members.length} member{members.length !== 1 ? 's' : ''}</span>
          )}
        </div>
        <div className="cb-topbar__right">
          {isRep && (
            <button
              className={`cb-btn ${editMode ? 'cb-btn--primary' : 'cb-btn--secondary'}`}
              onClick={() => {
                setEditMode(!editMode)
                setOpenDropdownId(null)
              }}
            >
              {editMode ? 'Done Editing' : 'Manage Roles'}
            </button>
          )}
        </div>
      </div>

      <div className="cb-page-content">
        <div className="cb-cards-grid">
          {members.map((m) => {
            const canEditThisUser = editMode && isRep && m.role !== 'rep'
            const isDropdownOpen = openDropdownId === m.uid

            return (
              <div key={m.uid} className={`cb-glass-card ${canEditThisUser ? 'cb-member-card--editable' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', overflow: 'hidden',
                  border: '2px solid rgba(255, 255, 255, 0.8)', flexShrink: 0,
                  background: 'rgba(0,0,0,0.05)'
                }}>
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.displayName)}`} alt={m.displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--cb-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '2px' }}>{m.displayName}</div>
                  {m.email && <div style={{ fontSize: '0.75rem', color: 'var(--cb-text-soft)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.email}</div>}
                </div>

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
                        <div className="cb-role-dropdown-menu" style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}>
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
      </div>
    </div>
  )
}
