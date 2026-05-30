import { Link } from 'react-router-dom'
import { BookOpen, Users, Building2, Calendar, ArrowRight, Zap, CheckCircle, AlertCircle } from 'lucide-react'
import { useApp } from '../store/AppContext'

interface StatCardProps {
  label: string
  value: number
  icon: React.ElementType
  to: string
  color: string
}

function StatCard({ label, value, icon: Icon, to, color }: StatCardProps) {
  return (
    <Link to={to} className={`group bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-0.5`}>
      <div className="flex items-start justify-between">
        <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
      </div>
      <div className="mt-4">
        <div className="text-3xl font-bold text-gray-900">{value}</div>
        <div className="text-sm text-gray-500 mt-0.5">{label}</div>
      </div>
    </Link>
  )
}

export default function Dashboard() {
  const { state } = useApp()
  const { subjects, teachers, classes, rooms, timetables } = state

  const readinessChecks = [
    { label: 'Subjects configured', ok: subjects.length > 0 },
    { label: 'Teachers added', ok: teachers.length > 0 },
    { label: 'Classes defined', ok: classes.length > 0 },
    { label: 'Rooms available', ok: rooms.length > 0 },
    { label: 'Teacher-subject assignments', ok: teachers.some(t => t.subjectIds.length > 0) },
  ]

  const allReady = readinessChecks.every(c => c.ok)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Welcome to TimePilot</h2>
        <p className="text-gray-500 mt-1">
          {state.settings.institutionName} — {state.settings.institutionType === 'school' ? 'School' : 'College'} Timetable Scheduler
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Subjects" value={subjects.length} icon={BookOpen} to="/subjects" color="bg-purple-500" />
        <StatCard label="Teachers" value={teachers.length} icon={Users} to="/teachers" color="bg-blue-500" />
        <StatCard label="Classes" value={classes.length} icon={Building2} to="/classes" color="bg-emerald-500" />
        <StatCard label="Timetables" value={timetables.length} icon={Calendar} to="/generate" color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Readiness */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Setup Checklist</h3>
          <div className="space-y-3">
            {readinessChecks.map(c => (
              <div key={c.label} className="flex items-center gap-3">
                {c.ok
                  ? <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  : <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                }
                <span className={`text-sm ${c.ok ? 'text-gray-700' : 'text-amber-700'}`}>{c.label}</span>
                {!c.ok && <span className="ml-auto text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Pending</span>}
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100">
            {allReady ? (
              <Link
                to="/generate"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors"
              >
                <Zap className="w-4 h-4" />
                Generate Timetable
              </Link>
            ) : (
              <p className="text-sm text-amber-700 bg-amber-50 rounded-xl px-4 py-3">
                Complete the checklist above before generating a timetable.
              </p>
            )}
          </div>
        </div>

        {/* Recent timetables */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Timetables</h3>
          {timetables.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No timetables generated yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {timetables.slice(0, 5).map(tt => (
                <Link
                  key={tt.id}
                  to={`/timetable/${tt.id}`}
                  className="block p-3 rounded-xl bg-gray-50 hover:bg-blue-50 transition-colors group"
                >
                  <div className="text-sm font-medium text-gray-800 group-hover:text-blue-700">
                    {new Date(tt.generatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">{tt.entries.length} scheduled periods</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
