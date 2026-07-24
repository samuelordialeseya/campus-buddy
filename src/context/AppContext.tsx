import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  increment,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import type { AppState, Task, TaskStatus } from '../types'
import { getDb } from '../lib/firebase'
import { AppContext, type AppContextValue } from './campusAppContext'
import { useAuth } from './useAuth'

function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`
}

const emptyState: AppState = {
  userName: 'Student',
  subjects: [],
  tasks: [],
  studyHoursThisWeek: 0,
  aiQueriesUsed: 0,
  activeBlockId: null,
  role: null,
  blockCode: null,
  memberCount: 0,
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [app, setApp] = useState<AppState>(emptyState)
  const [dataReady, setDataReady] = useState(false)

  useEffect(() => {
    if (!user) return
    const db = getDb()
    const uid = user.uid
    const unsubs: Array<() => void> = []

    // Subscribe to user doc
    unsubs.push(
      onSnapshot(doc(db, 'users', uid), (snap) => {
        const d = snap.data()
        setApp((s) => ({
          ...s,
          userName: (d?.displayName as string) ?? user.displayName ?? 'Student',
          studyHoursThisWeek: typeof d?.studyHoursThisWeek === 'number' ? d.studyHoursThisWeek : 0,
          aiQueriesUsed: typeof d?.aiQueriesUsed === 'number' ? d.aiQueriesUsed : 0,
          activeBlockId: d?.activeBlockId ?? null,
        }))
        setDataReady(true)
      })
    )

    unsubs.push(
      onSnapshot(collection(db, 'users', uid, 'tasks'), (snap) => {
        const tasks: Task[] = snap.docs.map((x) => {
          const d = x.data()
          const pr = d.priority
          const st = d.status
          return {
            id: x.id,
            title: String(d.title ?? ''),
            description: String(d.description ?? ''),
            deadline: String(d.deadline ?? new Date().toISOString()),
            priority: pr === 'high' || pr === 'medium' || pr === 'low' ? pr : 'medium',
            status: st === 'done' || st === 'todo' ? st : 'todo',
            ...(d.subjectId ? { subjectId: String(d.subjectId) } : {}),
          }
        })
        setApp((s) => ({ ...s, tasks }))
      }),
    )

    // Personal subjects fetching removed — subjects are now block-level

    return () => {
      unsubs.forEach((u) => u())
    }
  }, [user])

  // Subscribe to block member doc for role – re-runs when activeBlockId changes
  useEffect(() => {
    if (!user || !app.activeBlockId) {
      setApp((s) => ({ ...s, role: null }))
      return
    }
    const db = getDb()
    const unsub = onSnapshot(
      doc(db, 'blocks', app.activeBlockId, 'members', user.uid),
      (snap) => {
        const d = snap.data()
        const r = d?.role
        setApp((s) => ({
          ...s,
          role:
            r === 'rep' || r === 'officer' || r === 'member' ? r : 'member',
        }))
      }
    )
    return () => unsub()
  }, [user, app.activeBlockId])

  // Subscribe to the block document for display info
  useEffect(() => {
    if (!app.activeBlockId) {
      setApp((s) => ({ ...s, blockCode: null, memberCount: 0, subjects: [] }))
      return
    }
    const db = getDb()
    const unsubBlock = onSnapshot(
      doc(db, 'blocks', app.activeBlockId),
      (snap) => {
        const d = snap.data()
        setApp((s) => ({
          ...s,
          blockCode: (d?.blockCode as string) ?? null,
          memberCount: typeof d?.memberCount === 'number' ? d.memberCount : 0,
        }))
      }
    )

    // Subscribe to the block's subjects so they are available globally
    const unsubSubjects = onSnapshot(
      collection(db, 'blocks', app.activeBlockId, 'subjects'),
      (snap) => {
        const subjects = snap.docs.map((x) => {
          const d = x.data()
          return {
            id: x.id,
            code: String(d.code ?? ''),
            name: String(d.name ?? ''),
          }
        })
        setApp((s) => ({ ...s, subjects }))
      }
    )

    return () => {
      unsubBlock()
      unsubSubjects()
    }
  }, [app.activeBlockId])

  const setUserName = useCallback(
    (name: string) => {
      if (!user) return
      const n = name.trim() || 'Student'
      void updateDoc(doc(getDb(), 'users', user.uid), { displayName: n }).catch(console.error)
    },
    [user],
  )

  const addSubject = useCallback(
    (name: string) => {
      if (!user) return
      const n = name.trim()
      if (!n) return
      const id = newId()
      void setDoc(doc(getDb(), 'users', user.uid, 'subjects', id), { name: n }).catch(console.error)
    },
    [user],
  )

  const removeSubject = useCallback(
    (id: string) => {
      if (!user) return
      const db = getDb()
      void deleteDoc(doc(db, 'users', user.uid, 'subjects', id)).catch(console.error)
      void (async () => {
        for (const t of app.tasks.filter((x) => x.subjectId === id)) {
          await updateDoc(doc(db, 'users', user.uid, 'tasks', t.id), {
            subjectId: deleteField(),
          }).catch(console.error)
        }
      })()
    },
    [user, app.tasks],
  )

  const addTask = useCallback(
    (t: Omit<Task, 'id' | 'status'> & { status?: TaskStatus }) => {
      if (!user) return
      const id = newId()
      const payload = {
        title: t.title,
        description: t.description,
        deadline: t.deadline,
        priority: t.priority,
        status: t.status ?? 'todo',
        ...(t.subjectId ? { subjectId: t.subjectId } : {}),
      }
      void setDoc(doc(getDb(), 'users', user.uid, 'tasks', id), payload).catch(console.error)
    },
    [user],
  )

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>) => {
      if (!user) return
      const clean: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(patch)) {
        if (k === 'id') continue
        if (v !== undefined) clean[k] = v
      }
      void updateDoc(doc(getDb(), 'users', user.uid, 'tasks', id), clean).catch(console.error)
    },
    [user],
  )

  const toggleTaskDone = useCallback(
    (id: string) => {
      if (!user) return
      const t = app.tasks.find((x) => x.id === id)
      if (!t) return
      const next = t.status === 'done' ? 'todo' : 'done'
      void updateDoc(doc(getDb(), 'users', user.uid, 'tasks', id), { status: next }).catch(
        console.error,
      )
    },
    [user, app.tasks],
  )

  const deleteTask = useCallback(
    (id: string) => {
      if (!user) return
      void deleteDoc(doc(getDb(), 'users', user.uid, 'tasks', id)).catch(console.error)
    },
    [user],
  )

  const setStudyHoursThisWeek = useCallback(
    (n: number) => {
      if (!user) return
      const v = Math.max(0, Math.min(168, n))
      void updateDoc(doc(getDb(), 'users', user.uid), { studyHoursThisWeek: v }).catch(console.error)
    },
    [user],
  )

  const incrementAiQueries = useCallback(() => {
    if (!user) return
    void updateDoc(doc(getDb(), 'users', user.uid), { aiQueriesUsed: increment(1) }).catch(
      console.error,
    )
  }, [user])

  const taskById = useCallback((id: string) => app.tasks.find((t) => t.id === id), [app.tasks])
  const subjectById = useCallback(
    (id: string) => app.subjects.find((s) => s.id === id),
    [app.subjects],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      dataReady,
      activeBlockId: app.activeBlockId,
      role: app.role,
      blockCode: app.blockCode,
      memberCount: app.memberCount,
      userName: app.userName,
      setUserName,
      subjects: app.subjects,
      addSubject,
      removeSubject,
      tasks: app.tasks,
      addTask,
      updateTask,
      toggleTaskDone,
      deleteTask,
      studyHoursThisWeek: app.studyHoursThisWeek,
      setStudyHoursThisWeek,
      incrementAiQueries,
      aiQueriesUsed: app.aiQueriesUsed,
      taskById,
      subjectById,
    }),
    [
      dataReady,
      app.activeBlockId,
      app.role,
      app.blockCode,
      app.memberCount,
      app.userName,
      app.subjects,
      app.tasks,
      app.studyHoursThisWeek,
      app.aiQueriesUsed,
      setUserName,
      addSubject,
      removeSubject,
      addTask,
      updateTask,
      toggleTaskDone,
      deleteTask,
      setStudyHoursThisWeek,
      incrementAiQueries,
      taskById,
      subjectById,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
