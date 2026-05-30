import { useState } from 'react'
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { Room } from '../types'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'

const empty: Omit<Room, 'id'> = { name: '', capacity: 40, type: 'classroom' }

export default function Rooms() {
  const { state, dispatch } = useApp()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)
  const [form, setForm] = useState<Omit<Room, 'id'>>(empty)

  function openAdd() { setEditing(null); setForm(empty); setOpen(true) }
  function openEdit(r: Room) { setEditing(r); setForm({ name: r.name, capacity: r.capacity, type: r.type }); setOpen(true) }
  function handleClose() { setOpen(false) }

  function handleSave() {
    if (!form.name.trim()) return
    const payload: Room = { ...form, id: editing?.id ?? `room_${Date.now()}` }
    dispatch({ type: editing ? 'UPDATE_ROOM' : 'ADD_ROOM', payload })
    setOpen(false)
  }

  function handleDelete(id: string) {
    if (confirm('Delete this room?')) dispatch({ type: 'DELETE_ROOM', payload: id })
  }

  const typeColors: Record<Room['type'], string> = {
    classroom: 'bg-blue-100 text-blue-700',
    lab: 'bg-purple-100 text-purple-700',
    hall: 'bg-amber-100 text-amber-700',
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Rooms"
        subtitle="Manage classrooms, labs, and halls"
        action={
          <button onClick={openAdd} className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Room
          </button>
        }
      />

      {state.rooms.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No rooms yet</p>
          <button onClick={openAdd} className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add Room
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.rooms.map(room => (
            <div key={room.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-slate-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900">{room.name}</div>
                <div className="text-sm text-gray-400">Capacity: {room.capacity}</div>
                <span className={`mt-2 inline-flex text-xs font-medium px-2 py-0.5 rounded-full ${typeColors[room.type]}`}>
                  {room.type.charAt(0).toUpperCase() + room.type.slice(1)}
                </span>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(room)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(room.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <Modal title={editing ? 'Edit Room' : 'Add Room'} onClose={handleClose}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Room Name *</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Room 101"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
              <input
                type="number" min={1}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
              <div className="flex gap-2">
                {(['classroom', 'lab', 'hall'] as Room['type'][]).map(t => (
                  <button
                    key={t}
                    onClick={() => setForm(f => ({ ...f, type: t }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                      form.type === t ? 'bg-blue-600 text-white border-transparent' : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleClose} className="flex-1 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSave} className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
                {editing ? 'Save Changes' : 'Add Room'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
