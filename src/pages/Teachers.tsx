import { useState } from 'react'
import { Plus, Pencil, Trash2, Users } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { Teacher, Day } from '../types'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'

const ALL_DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const emptyTeacher: Omit<Teacher, 'id'> = {
  name: '',
  subjectIds: [],
  availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  maxPeriodsPerDay: 5,
}

export default function Teachers() {
  const { state, dispatch } = useApp()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Teacher | null>(null)
  const [form, setForm] = useState<Omit<Teacher, 'id'>>(emptyTeacher)

  function openAdd() { setEditing(null); setForm(emptyTeacher); setOpen(true) }
  function openEdit(t: Teacher) { setEditing(t); setForm({ name: t.name, subjectIds: t.subjectIds, availableDays: t.availableDays, maxPeriodsPerDay: t.maxPeriodsPerDay }); setOpen(true) }
  function handleClose() { setOpen(false) }

  function toggleSubject(id: string) {
    setForm(f => ({
      ...f,
      subjectIds: f.subjectIds.includes(id) ? f.subjectIds.filter(s => s !== id) : [...f.subjectIds, id]
    }))
  }

  function toggleDay(day: Day) {
    setForm(f => ({
      ...f,
      availableDays: f.availableDays.includes(day) ? f.availableDays.filter(d => d !== day) : [...f.availableDays, day]
    }))
  }

  function handleSave() {
    if (!form.name.trim()) return
    if (editing) {
      dispatch({ type: 'UPDATE_TEACHER', payload: { ...form, id: editing.id } })
    } else {
      dispatch({ type: 'ADD_TEACHER', payload: { ...form, id: `tch_${Date.now()}` } })
    }
    setOpen(false)
  }

  function handleDelete(id: string) {
    if (confirm('Delete this teacher?')) dispatch({ type: 'DELETE_TEACHER', payload: id })
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Teachers"
        subtitle="Manage teacher profiles, subjects and availability"
        action={
          <button onClick={openAdd} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Teacher
          </button>
        }
      />

      {state.teachers.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No teachers yet</p>
          <button onClick={openAdd} className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Teacher
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.teachers.map(teacher => {
            const teacherSubjects = state.subjects.filter(s => teacher.subjectIds.includes(s.id))
            return (
              <div key={teacher.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-700 font-bold text-sm">
                        {teacher.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{teacher.name}</div>
                      <div className="text-xs text-gray-400">Max {teacher.maxPeriodsPerDay} periods/day</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(teacher)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(teacher.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Subjects</p>
                    <div className="flex flex-wrap gap-1">
                      {teacherSubjects.length > 0
                        ? teacherSubjects.map(s => (
                          <span key={s.id} className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full text-white ${s.color}`}>{s.name}</span>
                        ))
                        : <span className="text-xs text-gray-300">No subjects assigned</span>
                      }
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Available Days</p>
                    <div className="flex flex-wrap gap-1">
                      {teacher.availableDays.map(d => (
                        <span key={d} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{d.slice(0, 3)}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {open && (
        <Modal title={editing ? 'Edit Teacher' : 'Add Teacher'} onClose={handleClose}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. John Smith"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subjects</label>
              {state.subjects.length === 0 ? (
                <p className="text-sm text-gray-400">No subjects defined yet. Add subjects first.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {state.subjects.map(s => (
                    <button
                      key={s.id}
                      onClick={() => toggleSubject(s.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                        form.subjectIds.includes(s.id)
                          ? `${s.color} text-white border-transparent`
                          : 'border-gray-200 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Available Days</label>
              <div className="flex flex-wrap gap-2">
                {ALL_DAYS.map(day => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      form.availableDays.includes(day)
                        ? 'bg-blue-600 text-white border-transparent'
                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Periods per Day</label>
              <input
                type="number" min={1} max={10}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.maxPeriodsPerDay}
                onChange={e => setForm(f => ({ ...f, maxPeriodsPerDay: parseInt(e.target.value) || 1 }))}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleClose} className="flex-1 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
                {editing ? 'Save Changes' : 'Add Teacher'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
