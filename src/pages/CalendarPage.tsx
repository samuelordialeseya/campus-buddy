import { useMemo } from 'react'
import {
  eachDayOfInterval,
  endOfWeek,
  format,
  isSameDay,
  parseISO,
  startOfWeek,
} from 'date-fns'
import { useApp } from '../context/useApp'

export function CalendarPage() {
  const { tasks } = useApp()
  const today = new Date()
  const start = startOfWeek(today, { weekStartsOn: 1 })
  const end = endOfWeek(today, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start, end })

  const byDay = useMemo(() => {
    const map = new Map<string, typeof tasks>()
    for (const t of tasks) {
      const key = format(parseISO(t.deadline), 'yyyy-MM-dd')
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(t)
    }
    return map
  }, [tasks])

  return (
    <div className="cb-page">
      <header className="cb-page-head">
        <h1>Calendar</h1>
        <p className="cb-muted">Weekly overview of deadlines and sessions.</p>
      </header>

      <div className="cb-cal-week-board">
        {days.map((d) => {
          const key = format(d, 'yyyy-MM-dd')
          const list = byDay.get(key) ?? []
          return (
            <div key={d.toISOString()} className={`cb-card cb-cal-board-col ${isSameDay(d, today) ? 'is-today' : ''}`}>
              <div className="cb-cal-board-col__head">
                <span>{format(d, 'EEE')}</span>
                <strong>{format(d, 'd')}</strong>
              </div>
              <div className="cb-cal-board-col__body">
                {list.length === 0 && <p className="cb-muted cb-cal-board__empty">No deadlines</p>}
                {list.map((t) => (
                  <div key={t.id} className={`cb-cal-block cb-cal-block--${t.priority}`}>
                    <span className="cb-cal-block__title">{t.title}</span>
                    <span className="cb-cal-block__meta">{format(parseISO(t.deadline), 'p')}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
