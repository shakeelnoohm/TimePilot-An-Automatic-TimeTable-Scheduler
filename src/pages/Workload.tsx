import { useApp } from '../store/AppContext'
import { BarChart3, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react'
import PageHeader from '../components/PageHeader'

export default function Workload() {
  const { state } = useApp()

  const latestTimetable = state.timetables[0]
  const teachableSlots = state.slots.filter(s => !s.isBreak)
  const totalSlotsPerWeek = teachableSlots.length * state.settings.workingDays.length

  // Build workload per teacher from latest timetable
  const teacherStats = state.teachers.map(teacher => {
    const assigned = latestTimetable
      ? latestTimetable.entries.filter(e => e.teacherId === teacher.id).length
      : 0
    const maxPossible = teacher.maxPeriodsPerDay * teacher.availableDays.filter(d =>
      state.settings.workingDays.includes(d)
    ).length
    const pct = maxPossible > 0 ? Math.round((assigned / maxPossible) * 100) : 0
    const status = pct >= 90 ? 'overloaded' : pct >= 60 ? 'good' : 'underused'

    // Per-day breakdown
    const dayBreakdown = state.settings.workingDays.map(day => ({
      day,
      count: latestTimetable
        ? latestTimetable.entries.filter(e => e.teacherId === teacher.id && e.day === day).length
        : 0,
      max: teacher.maxPeriodsPerDay,
    }))

    // Subjects being taught (from timetable)
    const subjectIds = latestTimetable
      ? Array.from(new Set(
          latestTimetable.entries.filter(e => e.teacherId === teacher.id).map(e => e.subjectId)
        ))
      : []

    return { teacher, assigned, maxPossible, pct, status, dayBreakdown, subjectIds }
  }).sort((a, b) => b.pct - a.pct)

  const overloaded = teacherStats.filter(t => t.status === 'overloaded').length
  const good       = teacherStats.filter(t => t.status === 'good').length
  const underused  = teacherStats.filter(t => t.status === 'underused').length

  return (
    <div className="p-8">
      <PageHeader
        title="Teacher Workload"
        subtitle={latestTimetable ? `Based on latest timetable — ${new Date(latestTimetable.generatedAt).toLocaleDateString('en-IN')}` : 'Generate a timetable first to see workload data'}
      />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Overloaded (≥90%)', count: overloaded, color: 'bg-red-50 border-red-200', text: 'text-red-700', icon: <AlertTriangle className="w-5 h-5 text-red-500" /> },
          { label: 'Well Balanced (60–89%)', count: good,  color: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', icon: <CheckCircle className="w-5 h-5 text-emerald-500" /> },
          { label: 'Underutilised (<60%)', count: underused, color: 'bg-amber-50 border-amber-200', text: 'text-amber-700', icon: <TrendingUp className="w-5 h-5 text-amber-500" /> },
        ].map(item => (
          <div key={item.label} className={`rounded-2xl border p-4 ${item.color} flex items-center gap-3`}>
            {item.icon}
            <div>
              <div className={`text-2xl font-bold ${item.text}`}>{item.count}</div>
              <div className={`text-xs ${item.text} opacity-80`}>{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Per-teacher bars */}
      <div className="space-y-3">
        {teacherStats.map(({ teacher, assigned, maxPossible, pct, status, dayBreakdown, subjectIds }) => {
          const subjectMap = Object.fromEntries(state.subjects.map(s => [s.id, s]))
          const barColor = status === 'overloaded' ? 'bg-red-500' : status === 'good' ? 'bg-emerald-500' : 'bg-amber-400'
          const badgeColor = status === 'overloaded' ? 'bg-red-100 text-red-700' : status === 'good' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'

          return (
            <div key={teacher.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-semibold text-gray-900">{teacher.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {assigned} / {maxPossible} periods · {teacher.availableDays.length} available days
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badgeColor}`}>
                  {pct}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 bg-gray-100 rounded-full mb-3 overflow-hidden">
                <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
              </div>

              {/* Day breakdown */}
              <div className="flex gap-1.5 mb-3">
                {dayBreakdown.map(({ day, count, max }) => (
                  <div key={day} className="flex-1 text-center">
                    <div className={`text-xs font-semibold rounded py-0.5 ${count > max ? 'bg-red-100 text-red-700' : count > 0 ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 text-gray-400'}`}>
                      {count}/{max}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{day.slice(0, 3)}</div>
                  </div>
                ))}
              </div>

              {/* Subjects */}
              {subjectIds.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {subjectIds.map(sid => {
                    const sub = subjectMap[sid]
                    return sub ? (
                      <span key={sid} className={`text-[10px] text-white px-2 py-0.5 rounded-full font-medium ${sub.color}`}>
                        {sub.name}
                      </span>
                    ) : null
                  })}
                </div>
              )}

              {!latestTimetable && (
                <p className="text-xs text-gray-400 italic">No timetable yet — showing teacher config only</p>
              )}
            </div>
          )
        })}

        {state.teachers.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <BarChart3 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No teachers defined yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
