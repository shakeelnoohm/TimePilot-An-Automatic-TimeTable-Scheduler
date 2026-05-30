import { useState } from 'react'
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { ClassSection } from '../types'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'

const empty: Omit<ClassSection, 'id'> = { name: '', grade: '', section: '', subjectIds: [], homeRoomId: '', teacherLocks: [] }

export default function Classes() {
  const { state, dispatch } = useApp()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<ClassSection | null>(null)
  const [form, setForm] = useState<Omit<ClassSection, 'id'>>(empty)

  function openAdd() { setEditing(null); setForm(empty); setOpen(true) }
  function openEdit(c: ClassSection) {
    setEditing(c)
    setForm({ name: c.name, grade: c.grade, section: c.section, subjectIds: c.subjectIds, homeRoomId: c.homeRoomId ?? '', teacherLocks: c.teacherLocks ?? [] })
    setOpen(true)
  }
  function handleClose() { setOpen(false) }

  function toggleSubject(id: string) {
    setForm(f => ({
      ...f,
      subjectIds: f.subjectIds.includes(id) ? f.subjectIds.filter(s => s !== id) : [...f.subjectIds, id]
    }))
  }

  function handleSave() {
    if (!form.name.trim()) return
    const payload: ClassSection = { ...form, id: editing?.id ?? `cls_${Date.now()}` }
    dispatch({ type: editing ? 'UPDATE_CLASS' : 'ADD_CLASS', payload })
    setOpen(false)
  }

  function handleDelete(id: string) {
    if (confirm('Delete this class?')) dispatch({ type: 'DELETE_CLASS', payload: id })
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Classes"
        subtitle="Define classes/sections and assign subjects to them"
        action={
          <button onClick={openAdd} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Class
          </button>
        }
      />

      {state.classes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No classes yet</p>
          <button onClick={openAdd} className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Class
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.classes.map(cls => {
            const classSubjects = state.subjects.filter(s => cls.subjectIds.includes(s.id))
            return (
              <div key={cls.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                      <span className="text-emerald-700 font-bold text-sm">{cls.grade}</span>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{cls.name}</div>
                      <div className="text-xs text-gray-400">Section {cls.section}</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(cls)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(cls.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {(() => {
                    const homeRoom = state.rooms.find(r => r.id === cls.homeRoomId)
                    return homeRoom ? (
                      <p className="text-xs text-gray-500">🏫 Home: <span className="font-medium">{homeRoom.name}</span></p>
                    ) : (
                      <p className="text-xs text-amber-500">⚠ No home room assigned</p>
                    )
                  })()}
                  <p className="text-xs text-gray-400">{classSubjects.length} subjects assigned</p>
                  <div className="flex flex-wrap gap-1">
                    {classSubjects.map(s => (
                      <span key={s.id} className={`text-xs text-white px-2 py-0.5 rounded-full font-medium ${s.color}`}>{s.name}</span>
                    ))}
                    {classSubjects.length === 0 && <span className="text-xs text-gray-300">No subjects assigned</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {open && (
        <Modal title={editing ? 'Edit Class' : 'Add Class'} onClose={handleClose}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Grade / Year *</label>
                <input
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}
                  placeholder="e.g. 10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Section *</label>
                <input
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))}
                  placeholder="e.g. A"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class Name *</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. 10-A"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Home Room (Classroom)</label>
              <select
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={form.homeRoomId}
                onChange={e => setForm(f => ({ ...f, homeRoomId: e.target.value }))}
              >
                <option value="">— No home room —</option>
                {state.rooms.filter(r => r.type === 'classroom' || r.type === 'hall').map(r => (
                  <option key={r.id} value={r.id}>{r.name} (cap. {r.capacity})</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">Teachers come to this room for normal classes.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subjects</label>
              {state.subjects.length === 0 ? (
                <p className="text-sm text-gray-400">No subjects defined yet.</p>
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
            {form.subjectIds.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teacher Locks <span className="text-xs font-normal text-gray-400">(optional)</span></label>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {form.subjectIds.map(subId => {
                    const sub = state.subjects.find(s => s.id === subId)
                    const capable = state.teachers.filter(t => t.subjectIds.includes(subId))
                    const locked = form.teacherLocks.find(l => l.subjectId === subId)
                    return (
                      <div key={subId} className="flex items-center gap-2">
                        <span className={`text-xs text-white px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${sub?.color}`}>{sub?.name}</span>
                        <select
                          className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          value={locked?.teacherId ?? ''}
                          onChange={e => {
                            const val = e.target.value
                            setForm(f => ({
                              ...f,
                              teacherLocks: val
                                ? [...f.teacherLocks.filter(l => l.subjectId !== subId), { subjectId: subId, teacherId: val }]
                                : f.teacherLocks.filter(l => l.subjectId !== subId)
                            }))
                          }}
                        >
                          <option value="">— Any capable teacher —</option>
                          {capable.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button onClick={handleClose} className="flex-1 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
                {editing ? 'Save Changes' : 'Add Class'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
