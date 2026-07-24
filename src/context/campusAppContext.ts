import { createContext } from 'react'
import type { Subject, Task, TaskStatus } from '../types'

export interface AppContextValue {
  dataReady: boolean
  activeBlockId: string | null
  role: 'rep' | 'officer' | 'member' | null
  blockCode: string | null
  memberCount: number
  userName: string
  setUserName: (name: string) => void
  subjects: Subject[]
  addSubject: (name: string) => void
  removeSubject: (id: string) => void
  tasks: Task[]
  addTask: (t: Omit<Task, 'id' | 'status'> & { status?: TaskStatus }) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  toggleTaskDone: (id: string) => void
  deleteTask: (id: string) => void
  studyHoursThisWeek: number
  setStudyHoursThisWeek: (n: number) => void
  incrementAiQueries: () => void
  aiQueriesUsed: number
  taskById: (id: string) => Task | undefined
  subjectById: (id: string) => Subject | undefined
}

export const AppContext = createContext<AppContextValue | null>(null)
