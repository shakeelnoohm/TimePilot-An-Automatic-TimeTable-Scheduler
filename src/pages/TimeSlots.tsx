import { useState } from 'react'
import { Plus, Trash2, Clock, Coffee } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { TimeSlot } from '../types'
import PageHeader from '../components/PageHeader'

export default function TimeSlots() {
  const { state, dispatch } = useApp()
  const [form, setForm] = useState({ label: '', startTime: '', endTime: '', isBreak: false })

  function handleAdd() {
    if (!form.startTime || !form.endTime) return
    const label = form.label || `${form.startTime} - ${form.endTime}`
    const slot: TimeSlot = { ...form, label, id: `slot_${Date.now()}` }
    dispatch({ type: 'SET_SLOTS', payload: [...state.slots, slot] })
    setForm({ label: '', startTime: '', endTime: '', isBreak: false })
  }

  function handleDelete(id: string) {
    dispatch({ type: 'SET_SLOTS', payload: state.slots.filter(s => s.id !== id) })
  }

  function moveUp(idx: number) {
    if (idx === 0) return
    const slots = [...state.slots]
    ;[slots[idx - 1], slots[idx]] = [slots[idx], slots[idx - 1]]
    dispatch({ type: 'SET_SLOTS', payload: slots })
  }

  function moveDown(idx: number) {
    if (idx === state.slots.length - 1) return
    const slots = [...state.slots]
    ;[slots[idx], slots[idx + 1]] = [slots[idx + 1], slots[idx]]
    dispatch({ type: 'SET_SLOTS', payload: slots })
  }

  const teachingCount = state.slots.filter(s => !s.isBreak).length
  const breakCount = state.slots.filter(s => s.isBreak).length

  return (
    <div className="p-8">
      <PageHeader
        title="Time Slots"
        subtitle={`${teachingCount} teaching periods · ${breakCount} breaks`}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Slot list */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Configured Slots</span>
              <span className="text-xs text-gray-400">{state.slots.length} total</span>
            </div>
            {state.slots.length === 0 ? (
              <div className="text-center py-16">
                <Clock className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No time slots configured</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {state.slots.map((slot, idx) => (
                  <div key={slot.id} className={`flex items-center gap-3 px-5 py-3 ${slot.isBreak ? 'bg-amber-50' : ''}`}>
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveUp(idx)} className="text-gray-300 hover:text-gray-500 text-xs leading-none">▲</button>
                      <button onClick={() => moveDown(idx)} className="text-gray-300 hover:text-gray-500 text-xs leading-none">▼</button>
                    </div>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${slot.isBreak ? 'bg-amber-100' : 'bg-blue-100'}`}>
                      {slot.isBreak
                        ? <Coffee className="w-4 h-4 text-amber-600" />
                        : <Clock className="w-4 h-4 text-blue-600" />
                      }
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">{slot.label}</div>
                      <div className="text-xs text-gray-400">{slot.startTime} – {slot.endTime}</div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${slot.isBreak ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                      {slot.isBreak ? 'Break' : 'Teaching'}
                    </span>
                    <button onClick={() => handleDelete(slot.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add slot */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-fit">
          <h3 className="font-semibold text-gray-900 mb-4">Add Time Slot</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Label (optional)</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                placeholder="e.g. Period 1"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Start Time *</label>
                <input
                  type="time"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">End Time *</label>
                <input
                  type="time"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded accent-amber-500"
                checked={form.isBreak}
                onChange={e => setForm(f => ({ ...f, isBreak: e.target.checked }))}
              />
              <span className="text-sm text-gray-700">This is a break period</span>
            </label>
            <button
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Slot
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
