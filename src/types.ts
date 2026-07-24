export type TaskPriority = 'high' | 'medium' | 'low'
export type TaskStatus = 'todo' | 'done'

export interface Task {
  id: string
  title: string
  description: string
  deadline: string
  priority: TaskPriority
  status: TaskStatus
  subjectId?: string
}

export interface Subject {
  id: string
  code?: string
  name: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export interface AppState {
  userName: string
  subjects: Subject[]
  tasks: Task[]
  studyHoursThisWeek: number
  aiQueriesUsed: number
  activeBlockId: string | null
  role: 'rep' | 'officer' | 'member' | null
  blockCode: string | null
  memberCount: number
}
