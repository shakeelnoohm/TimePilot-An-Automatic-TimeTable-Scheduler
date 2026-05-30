import { useState } from 'react'
import { Plus, Pencil, Trash2, BookOpen, FlaskConical } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { Subject } from '../types'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'

const COLORS = [
  { label: 'Blue',   bg: 'bg-blue-500',   light: 'bg-blue-100 text-blue-700' },
  { label: 'Purple', bg: 'bg-purple-500',  light: 'bg-purple-100 text-purple-700' },
  { label: 'Green',  bg: 'bg-emerald-500', light: 'bg-emerald-100 text-emerald-700' },
  { label: 'Red',    bg: 'bg-red-500',     light: 'bg-red-100 text-red-700' },
  { label: 'Orange', bg: 'bg-orange-500',  light: 'bg-orange-100 text-orange-700' },
  { label: 'Pink',   bg: 'bg-pink-500',    light: 'bg-pink-100 text-pink-700' },
  { label: 'Teal',   bg: 'bg-teal-500',    light: 'bg-teal-100 text-teal-700' },
  { label: 'Indigo', bg: 'bg-indigo-500',  light: 'bg-indigo-100 text-indigo-700' },
]

const empty: Omit<Subject, 'id'> = { name: '', code: '', color: 'bg-blue-500', periodsPerWeek: 4, needsLab: false, consecutivePeriods: 1 }

export default function Subjects() {
  const { state, dispatch } = useApp()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Subject | null>(null)
  const [form, setForm] = useState<Omit<Subject, 'id'>>(empty)

  function openAdd() { setEditing(null); setForm(empty); setOpen(true) }
  function openEdit(s: Subject) { setEditing(s); setForm({ name: s.name, code: s.code, color: s.color, periodsPerWeek: s.periodsPerWeek, needsLab: s.needsLab ?? false, consecutivePeriods: s.consecutivePeriods ?? 1 }); setOpen(true) }
  function handleClose() { setOpen(false) }

  function handleSave() {
    if (!form.name.trim()) return
    if (editing) {
      dispatch({ type: 'UPDATE_SUBJECT', payload: { ...form, id: editing.id } })
    } else {
      dispatch({ type: 'ADD_SUBJECT', payload: { ...form, id: `sub_${Date.now()}` } })
    }
    setOpen(false)
  }

  function handleDelete(id: string) {
    if (confirm('Delete this subject?')) dispatch({ type: 'DELETE_SUBJECT', payload: id })
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Subjects"
        subtitle="Manage all subjects offered by your institution"
        action={
          <button onClick={openAdd} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Subject
          </button>
        }
      />

      {state.subjects.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No subjects yet</p>
          <p className="text-sm text-gray-400 mt-1">Add your first subject to get started</p>
          <button onClick={openAdd} className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Subject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.subjects.map(sub => {
            const colorDef = COLORS.find(c => c.bg === sub.color) || COLORS[0]
            return (
              <div key={sub.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl ${sub.color} flex items-center justify-center flex-shrink-0`}>
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900 truncate">{sub.name}</div>
                  <div className="text-sm text-gray-400">{sub.code}</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${colorDef.light}`}>
                      {sub.periodsPerWeek} periods/week
                    </span>
                    {sub.needsLab && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                        <FlaskConical className="w-3 h-3" /> Lab
                      </span>
                    )}
                    {(sub.consecutivePeriods ?? 1) > 1 && (
                      <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                        {sub.consecutivePeriods}× block
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(sub)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(sub.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {open && (
        <Modal title={editing ? 'Edit Subject' : 'Add Subject'} onClose={handleClose}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name *</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Mathematics"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject Code</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                placeholder="e.g. MATH101"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Periods per Week</label>
              <input
                type="number" min={1} max={20}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.periodsPerWeek} onChange={e => setForm(f => ({ ...f, periodsPerWeek: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                  <button key={c.bg} onClick={() => setForm(f => ({ ...f, color: c.bg }))}
                    className={`w-8 h-8 rounded-full ${c.bg} transition-transform ${form.color === c.bg ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Session Type</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setForm(f => ({ ...f, needsLab: false }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                    !form.needsLab ? 'bg-blue-600 text-white border-transparent' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  <BookOpen className="w-4 h-4" /> Normal Class
                </button>
                <button
                  onClick={() => setForm(f => ({ ...f, needsLab: true }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                    form.needsLab ? 'bg-purple-600 text-white border-transparent' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  <FlaskConical className="w-4 h-4" /> Lab Session
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                {form.needsLab ? 'Students travel to a lab room for this subject.' : 'Teacher comes to the class room for this subject.'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Consecutive Periods (Block)</label>
              <div className="flex gap-2">
                {[1, 2, 3].map(n => (
                  <button
                    key={n}
                    onClick={() => setForm(f => ({ ...f, consecutivePeriods: n }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                      form.consecutivePeriods === n ? 'bg-indigo-600 text-white border-transparent' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {n === 1 ? 'Single' : n === 2 ? 'Double' : 'Triple'}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                {form.consecutivePeriods === 1 ? 'Normal single period.' : `Placed as ${form.consecutivePeriods} back-to-back periods.`}
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleClose} className="flex-1 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
                {editing ? 'Save Changes' : 'Add Subject'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
