import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { useAuth } from '../context/useAuth'

// ─── Helpers ────────────────────────────────────────────────────────────────
function generateJoinCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

function generateBlockId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

type Tab = 'join' | 'create'

export function Onboarding() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState<Tab>('join')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Join form state
  const [joinCode, setJoinCode] = useState('')

  // Create form state
  const [blockCode, setBlockCode] = useState('')   // e.g. CS1203
  const [course, setCourse]       = useState('')   // e.g. BS Computer Science
  const [year, setYear]           = useState('1')  // 1-5
  const [semester, setSemester]   = useState('1')  // 1 or 2
  const [schoolYear, setSchoolYear] = useState('2025-2026')

  // ── Join block ──────────────────────────────────────────────────────────────
  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    const code = joinCode.trim().toUpperCase()
    if (code.length !== 6) { setError('Join code must be 6 characters.'); return }
    setError('')
    setBusy(true)
    try {
      const db = getDb()
      const q = query(collection(db, 'blocks'), where('joinCode', '==', code))
      const snap = await getDocs(q)
      if (snap.empty) { setError('No block found with that code. Check with your Block Rep.'); setBusy(false); return }
      const blockDoc = snap.docs[0]
      const blockId = blockDoc.id
      // Add member doc
      await setDoc(doc(db, 'blocks', blockId, 'members', user.uid), {
        uid: user.uid,
        displayName: user.displayName ?? 'Student',
        email: user.email ?? '',
        role: 'member',
        joinedAt: new Date().toISOString(),
      })
      // Link block to user profile
      await updateDoc(doc(db, 'users', user.uid), { activeBlockId: blockId })
      navigate('/')
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  // ── Create block ────────────────────────────────────────────────────────────
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    const code = blockCode.trim().toUpperCase()
    if (!code) { setError('Block code is required.'); return }
    setError('')
    setBusy(true)
    try {
      const db = getDb()
      const blockId = generateBlockId()
      const joinCode = generateJoinCode()
      // Create block document
      await setDoc(doc(db, 'blocks', blockId), {
        blockCode: code,
        course: course.trim(),
        year: Number(year),
        semester: Number(semester),
        schoolYear: schoolYear.trim(),
        joinCode,
        createdBy: user.uid,
        createdAt: new Date().toISOString(),
        memberCount: 1,
      })
      // Create rep member doc
      await setDoc(doc(db, 'blocks', blockId, 'members', user.uid), {
        uid: user.uid,
        displayName: user.displayName ?? 'Student',
        email: user.email ?? '',
        role: 'rep',
        joinedAt: new Date().toISOString(),
      })
      // Link block to user profile
      await updateDoc(doc(db, 'users', user.uid), { activeBlockId: blockId })
      navigate('/')
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cb-onboarding-page">
      <div className="cb-onboarding-card cb-animate-in">
        {/* Brand */}
        <div className="cb-onboarding-brand">
          <svg className="cb-onboarding-logo-icon" width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2L22 7.7735L12 13.547L2 7.7735L12 2ZM12 4.3094L4.8541 8.2735L12 12.2376L19.1459 8.2735L12 4.3094Z" fill="currentColor" />
            <path d="M2 12.2265L12 18L22 12.2265" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M2 16.4531L12 22.2266L22 16.4531" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          </svg>
          <h1 className="cb-onboarding-title">Campus Buddy</h1>
          <p className="cb-onboarding-subtitle">Your block's digital homeroom. Join an existing block or create one for your class.</p>
        </div>

        {/* Tabs */}
        <div className="cb-onboarding-tabs" role="tablist">
          <button
            id="tab-join"
            type="button"
            role="tab"
            aria-selected={tab === 'join'}
            className={tab === 'join' ? 'is-active' : ''}
            onClick={() => { setTab('join'); setError('') }}
          >
            🔑 Join a Block
          </button>
          <button
            id="tab-create"
            type="button"
            role="tab"
            aria-selected={tab === 'create'}
            className={tab === 'create' ? 'is-active' : ''}
            onClick={() => { setTab('create'); setError('') }}
          >
            ✨ Create a Block
          </button>
        </div>

        {/* Error */}
        {error && <p className="cb-onboarding-error" role="alert">{error}</p>}

        {/* ── JOIN FORM ── */}
        {tab === 'join' && (
          <form className="cb-onboarding-form" onSubmit={(e) => void handleJoin(e)}>
            <div className="cb-onboarding-join-hero">
              <span className="cb-onboarding-join-icon">🏫</span>
              <p className="cb-onboarding-join-hint">Ask your <strong>Block Representative</strong> for the 6-character join code.</p>
            </div>
            <label className="cb-field">
              <span>Join Code</span>
              <input
                id="joinCodeInput"
                className="cb-input cb-input--code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g. AB1C2D"
                maxLength={6}
                autoComplete="off"
                required
              />
            </label>
            <button
              id="joinBlockBtn"
              type="submit"
              className="cb-btn cb-btn--primary cb-btn--block"
              disabled={busy}
            >
              {busy ? 'Joining…' : 'Join Block →'}
            </button>
          </form>
        )}

        {/* ── CREATE FORM ── */}
        {tab === 'create' && (
          <form className="cb-onboarding-form" onSubmit={(e) => void handleCreate(e)}>
            <div className="cb-onboarding-create-notice">
              <span>⚡</span>
              <p>You'll become the <strong>Block Representative</strong>. A shareable join code will be generated automatically.</p>
            </div>
            <label className="cb-field">
              <span>Block / Section Code</span>
              <input
                id="blockCodeInput"
                className="cb-input"
                value={blockCode}
                onChange={(e) => setBlockCode(e.target.value)}
                placeholder="e.g. CS1203, IT2B"
                required
              />
            </label>
            <label className="cb-field">
              <span>Course / Program</span>
              <input
                id="courseInput"
                className="cb-input"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g. BS Computer Science"
              />
            </label>
            <div className="cb-onboarding-row">
              <label className="cb-field">
                <span>Year</span>
                <select id="yearSelect" className="cb-input" value={year} onChange={(e) => setYear(e.target.value)}>
                  {['1','2','3','4','5'].map((y) => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </label>
              <label className="cb-field">
                <span>Semester</span>
                <select id="semesterSelect" className="cb-input" value={semester} onChange={(e) => setSemester(e.target.value)}>
                  <option value="1">1st Semester</option>
                  <option value="2">2nd Semester</option>
                </select>
              </label>
            </div>
            <label className="cb-field">
              <span>School Year</span>
              <input
                id="schoolYearInput"
                className="cb-input"
                value={schoolYear}
                onChange={(e) => setSchoolYear(e.target.value)}
                placeholder="e.g. 2025-2026"
              />
            </label>
            <button
              id="createBlockBtn"
              type="submit"
              className="cb-btn cb-btn--primary cb-btn--block"
              disabled={busy}
            >
              {busy ? 'Creating…' : 'Create Block ✨'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
