import { useState } from 'react'
import { UserX, Plus, Trash2, ChevronDown } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { SubstituteEntry } from '../types'
import PageHeader from '../components/PageHeader'

export default function Substitutes() {
  const { state, dispatch } = useApp()
  const substitutes = state.substitutes ?? []

  const latestTimetable = state.timetables[0]
  const teachableSlots = state.slots.filter(s => !s.isBreak)

  const [form, setForm] = useState({
    date: '',
    absentTeacherId: '',
    slotId: '',
    classId: '',
    substituteTeacherId: '',
  })

  // When absent teacher + date + slot are set, auto-find what class they're teaching
  const absEntries = latestTimetable && form.absentTeacherId && form.date
    ? (() => {
        const dow = new Date(form.date).toLocaleDateString('en-US', { weekday: 'long' }) as string
        return latestTimetable.entries.filter(e =>
          e.teacherId === form.absentTeacherId && e.day === (dow as never)
        )
      })()
    : []

  function handleAdd() {
    if (!form.date || !form.absentTeacherId || !form.slotId || !form.classId || !form.substituteTeacherId) return
    const entry: SubstituteEntry = { ...form, id: `sub_${Date.now()}` }
    dispatch({ type: 'ADD_SUBSTITUTE', payload: entry })
    setForm({ date: '', absentTeacherId: '', slotId: '', classId: '', substituteTeacherId: '' })
  }

  const teacherMap = Object.fromEntries(state.teachers.map(t => [t.id, t]))
  const classMap   = Object.fromEntries(state.classes.map(c => [c.id, c]))
  const slotMap    = Object.fromEntries(state.slots.map(s => [s.id, s]))
  const subjectMap = Object.fromEntries(state.subjects.map(s => [s.id, s]))

  return (
    <div className="p-8">
      <PageHeader
        title="Substitute Teachers"
        subtitle="Assign substitute teachers when a teacher is absent"
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Substitution log */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Substitution Log</span>
            <span className="text-xs text-gray-400">{substitutes.length} entries</span>
          </div>
          {substitutes.length === 0 ? (
            <div className="py-16 text-center">
              <UserX className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No substitutions logged yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {[...substitutes].reverse().map(sub => {
                const absentTeacher = teacherMap[sub.absentTeacherId]
                const substituteTeacher = teacherMap[sub.substituteTeacherId]
                const cls = classMap[sub.classId]
                const slot = slotMap[sub.slotId]
                return (
                  <div key={sub.id} className="flex items-start gap-4 px-5 py-4">
                    <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                      <UserX className="w-4 h-4 text-red-500" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">
                        {new Date(sub.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                        {' · '}{slot?.label}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Class <span className="font-medium">{cls?.name}</span>
                        {' — '}
                        <span className="text-red-500 line-through">{absentTeacher?.name}</span>
                        {' → '}
                        <span className="text-emerald-600 font-medium">{substituteTeacher?.name}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => dispatch({ type: 'DELETE_SUBSTITUTE', payload: sub.id })}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Add form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-fit">
          <h3 className="font-semibold text-gray-900 mb-4">Log Substitution</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
              <input type="date"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Absent Teacher *</label>
              <div className="relative">
                <select
                  className="w-full appearance-none border border-gray-200 rounded-xl px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={form.absentTeacherId}
                  onChange={e => setForm(f => ({ ...f, absentTeacherId: e.target.value, slotId: '', classId: '' }))}
                >
                  <option value="">— Select teacher —</option>
                  {state.teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Show periods the absent teacher has on that day */}
            {absEntries.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Period to Cover *</label>
                <div className="relative">
                  <select
                    className="w-full appearance-none border border-gray-200 rounded-xl px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={form.slotId + '|' + form.classId}
                    onChange={e => {
                      const [slotId, classId] = e.target.value.split('|')
                      setForm(f => ({ ...f, slotId, classId }))
                    }}
                  >
                    <option value="|">— Select period —</option>
                    {absEntries.map(e => {
                      const slot = slotMap[e.slotId]
                      const cls = classMap[e.classId]
                      const sub = subjectMap[e.subjectId]
                      return (
                        <option key={`${e.slotId}|${e.classId}`} value={`${e.slotId}|${e.classId}`}>
                          {slot?.label} · {cls?.name} · {sub?.name}
                        </option>
                      )
                    })}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            )}

            {absEntries.length === 0 && form.absentTeacherId && form.date && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Time Slot *</label>
                <div className="relative">
                  <select
                    className="w-full appearance-none border border-gray-200 rounded-xl px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={form.slotId} onChange={e => setForm(f => ({ ...f, slotId: e.target.value }))}
                  >
                    <option value="">— Select slot —</option>
                    {teachableSlots.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                <label className="block text-xs font-medium text-gray-600 mb-1 mt-2">Class *</label>
                <div className="relative">
                  <select
                    className="w-full appearance-none border border-gray-200 rounded-xl px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={form.classId} onChange={e => setForm(f => ({ ...f, classId: e.target.value }))}
                  >
                    <option value="">— Select class —</option>
                    {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Substitute Teacher *</label>
              <div className="relative">
                <select
                  className="w-full appearance-none border border-gray-200 rounded-xl px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={form.substituteTeacherId}
                  onChange={e => setForm(f => ({ ...f, substituteTeacherId: e.target.value }))}
                >
                  <option value="">— Select substitute —</option>
                  {state.teachers.filter(t => t.id !== form.absentTeacherId).map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <button onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
              <Plus className="w-4 h-4" /> Log Substitution
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
