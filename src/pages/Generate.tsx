import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, AlertTriangle, CheckCircle, Trash2, Eye } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { generateTimetable } from '../scheduler/generator'
import PageHeader from '../components/PageHeader'

export default function Generate() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState<{ warnings: string[]; success: boolean } | null>(null)

  const canGenerate =
    state.classes.length > 0 &&
    state.teachers.length > 0 &&
    state.subjects.length > 0 &&
    state.rooms.length > 0 &&
    state.slots.filter(s => !s.isBreak).length > 0

  function handleGenerate() {
    setGenerating(true)
    setResult(null)
    setTimeout(() => {
      const res = generateTimetable({
        classes: state.classes,
        teachers: state.teachers,
        subjects: state.subjects,
        rooms: state.rooms,
        slots: state.slots,
        days: state.settings.workingDays,
        institutionName: state.settings.institutionName,
      })
      if (res.success && res.timetable) {
        dispatch({ type: 'ADD_TIMETABLE', payload: res.timetable })
        setResult({ success: true, warnings: res.warnings })
        setTimeout(() => navigate(`/timetable/${res.timetable!.id}`), 1200)
      } else {
        setResult({ success: false, warnings: res.warnings })
      }
      setGenerating(false)
    }, 600)
  }

  function handleDelete(id: string) {
    if (confirm('Delete this timetable?')) dispatch({ type: 'DELETE_TIMETABLE', payload: id })
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Generate Timetable"
        subtitle="Automatically schedule classes with constraint-based algorithm"
      />

      {/* Stats summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Classes', val: state.classes.length, ok: state.classes.length > 0 },
          { label: 'Teachers', val: state.teachers.length, ok: state.teachers.length > 0 },
          { label: 'Subjects', val: state.subjects.length, ok: state.subjects.length > 0 },
          { label: 'Rooms', val: state.rooms.length, ok: state.rooms.length > 0 },
        ].map(item => (
          <div key={item.label} className={`bg-white rounded-xl p-4 border ${item.ok ? 'border-gray-100' : 'border-amber-200 bg-amber-50'}`}>
            <div className={`text-2xl font-bold ${item.ok ? 'text-gray-900' : 'text-amber-700'}`}>{item.val}</div>
            <div className={`text-xs mt-0.5 ${item.ok ? 'text-gray-500' : 'text-amber-600'}`}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Generate button */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <h3 className="font-semibold text-gray-900 mb-2">Run Scheduler</h3>
        <p className="text-sm text-gray-500 mb-4">
          The algorithm will assign subjects to time slots while respecting teacher availability,
          max periods per day, and room conflicts.
        </p>

        {!canGenerate && (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-700">
              Please set up at least one class, teacher, subject, room, and teaching time slot before generating.
            </div>
          </div>
        )}

        {result && (
          <div className={`flex items-start gap-3 rounded-xl p-4 mb-4 border ${result.success ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            {result.success
              ? <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              : <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            }
            <div>
              <p className={`text-sm font-medium ${result.success ? 'text-emerald-700' : 'text-red-700'}`}>
                {result.success ? 'Timetable generated! Redirecting…' : 'Generation failed.'}
              </p>
              {result.warnings.map((w, i) => (
                <p key={i} className="text-xs text-amber-700 mt-1">⚠ {w}</p>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={!canGenerate || generating}
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Zap className={`w-5 h-5 ${generating ? 'animate-pulse' : ''}`} />
          {generating ? 'Generating…' : 'Generate Timetable'}
        </button>
      </div>

      {/* Previous timetables */}
      {state.timetables.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Generated Timetables</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {state.timetables.map(tt => (
              <div key={tt.id} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800">
                    {new Date(tt.generatedAt).toLocaleString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {tt.entries.length} periods · {tt.days.length} days
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/timetable/${tt.id}`)}
                  className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  <Eye className="w-4 h-4" /> View
                </button>
                <button
                  onClick={() => handleDelete(tt.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
