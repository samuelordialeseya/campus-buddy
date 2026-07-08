import { useMemo } from 'react'
import { useApp } from '../context/useApp'
import { buildStudyPlan } from '../lib/planner'

export function Planner() {
  const { tasks, taskById } = useApp()
  const plan = useMemo(() => buildStudyPlan(tasks, 7), [tasks])

  return (
    <div className="cb-page">
      <header className="cb-page-head">
        <h1>Smart planner</h1>
        <p className="cb-muted">
          Open tasks are spread across the week by deadline and priority. Refine tasks on the Tasks page.
        </p>
      </header>

      <div className="cb-planner-grid">
        {plan.map((day) => (
          <div key={day.date} className="cb-card cb-plan-day">
            <h3 className="cb-plan-day__title">{day.label}</h3>
            {day.taskIds.length === 0 ? (
              <p className="cb-muted">Light day — review or rest.</p>
            ) : (
              <ul className="cb-plan-list">
                {day.taskIds.map((id) => {
                  const t = taskById(id)
                  if (!t) return null
                  return (
                    <li key={id}>
                      <span className={`cb-dot cb-dot--${t.priority}`} />
                      {t.title}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
