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
  const [loading, setLoading] = useState(true)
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
            <h1 className="cb-page-title">Members</h1>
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
          <h1 className="cb-page-title">{blockCode ? `${blockCode} Members` : 'Members'}</h1>
          <span className="cb-badge cb-badge--neutral">{members.length} student{members.length !== 1 ? 's' : ''}</span>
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
        <div className="cb-members-grid">
          {members.map((m) => {
            const canEditThisUser = editMode && isRep && m.role !== 'rep'
            const isDropdownOpen = openDropdownId === m.uid

            return (
              <div key={m.uid} className={`cb-member-card ${canEditThisUser ? 'cb-member-card--editable' : ''}`}>
                <div className="cb-member-card__avatar">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.displayName)}`} alt={m.displayName} />
                </div>
                
                <div className="cb-member-card__info">
                  <div className="cb-member-card__name">{m.displayName}</div>
                  {m.email && <div className="cb-member-card__email">{m.email}</div>}
                </div>

                <div className="cb-member-card__role">
                  {canEditThisUser ? (
                    <div className="cb-role-dropdown-container">
                      <button 
                        className={`cb-role-badge cb-role-badge--${m.role} cb-role-badge--interactive`}
                        onClick={() => setOpenDropdownId(isDropdownOpen ? null : m.uid)}
                      >
                        {m.role === 'rep' ? 'Rep' : m.role === 'officer' ? 'Officer' : 'Member'} ▾
                      </button>
                      
                      {isDropdownOpen && (
                        <div className="cb-role-dropdown-menu">
                          <button onClick={() => void handleRoleChange(m.uid, 'officer')}>Make Officer</button>
                          <button onClick={() => void handleRoleChange(m.uid, 'member')}>Make Member</button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className={`cb-role-badge cb-role-badge--${m.role}`}>
                      {m.role === 'rep' ? 'Block Rep' : m.role === 'officer' ? 'Officer' : 'Member'}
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
