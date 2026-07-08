import { addDays, format, isBefore, parseISO, startOfDay } from 'date-fns'
import type { Task } from '../types'

const priorityRank: Record<string, number> = { high: 0, medium: 1, low: 2 }

export interface DayPlan {
  date: string
  label: string
  taskIds: string[]
}

/** Spread incomplete tasks across days from today until each task's deadline (simple MVP). */
export function buildStudyPlan(tasks: Task[], daysAhead = 7): DayPlan[] {
  const today = startOfDay(new Date())
  const open = tasks
    .filter((t) => t.status === 'todo')
    .sort((a, b) => {
      const da = parseISO(a.deadline).getTime()
      const db = parseISO(b.deadline).getTime()
      if (da !== db) return da - db
      return priorityRank[a.priority] - priorityRank[b.priority]
    })

  const plans: DayPlan[] = []
  for (let i = 0; i < daysAhead; i++) {
    const d = addDays(today, i)
    plans.push({
      date: format(d, 'yyyy-MM-dd'),
      label: format(d, 'EEE MMM d'),
      taskIds: [],
    })
  }

  for (const task of open) {
    const due = startOfDay(parseISO(task.deadline))
    const start = today
    if (isBefore(due, start)) {
      plans[0]?.taskIds.push(task.id)
      continue
    }
    let span = Math.ceil((due.getTime() - start.getTime()) / 86400000)
    span = Math.max(1, Math.min(span, daysAhead))
    const slot = Math.min(span - 1, daysAhead - 1)
    const urgent = task.priority === 'high'
    const idx = urgent ? 0 : Math.floor(slot / 2)
    if (plans[idx]) plans[idx].taskIds.push(task.id)
    else plans[plans.length - 1]?.taskIds.push(task.id)
  }

  return plans
}
