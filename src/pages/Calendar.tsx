import { useState } from 'react'
import { Plus, Trash2, CalendarDays, RefreshCcw } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { HolidayEntry, Day } from '../types'
import PageHeader from '../components/PageHeader'

const DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Calendar() {
  const { state, dispatch } = useApp()
  const holidays = state.holidays ?? []

  const [form, setForm] = useState({ date: '', label: '', recurring: false, day: '' as Day | '' })

  function handleAdd() {
    if (!form.label.trim()) return
    if (!form.recurring && !form.date) return
    if (form.recurring && !form.day) return

    const entry: HolidayEntry = {
      id: `hol_${Date.now()}`,
      label: form.label,
      date: form.recurring ? '' : form.date,
      recurring: form.recurring,
      day: form.recurring ? (form.day as Day) : undefined,
    }
    dispatch({ type: 'ADD_HOLIDAY', payload: entry })
    setForm({ date: '', label: '', recurring: false, day: '' })
  }

  const oneTimeHols = holidays.filter(h => !h.recurring).sort((a, b) => a.date.localeCompare(b.date))
  const recurringHols = holidays.filter(h => h.recurring)

  return (
    <div className="p-8">
      <PageHeader
        title="Academic Calendar"
        subtitle="Mark holidays and recurring off-days to exclude from scheduling"
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Holiday list */}
        <div className="xl:col-span-2 space-y-4">
          {/* Recurring */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 bg-purple-50 border-b border-purple-100 flex items-center gap-2">
              <RefreshCcw className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-semibold text-purple-800">Recurring Off-Days</span>
              <span className="ml-auto text-xs text-purple-400">{recurringHols.length}</span>
            </div>
            {recurringHols.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">No recurring off-days</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {recurringHols.map(h => (
                  <div key={h.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <RefreshCcw className="w-4 h-4 text-purple-500" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">{h.label}</div>
                      <div className="text-xs text-gray-400">Every {h.day}</div>
                    </div>
                    <button onClick={() => dispatch({ type: 'DELETE_HOLIDAY', payload: h.id })}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* One-time */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 bg-amber-50 border-b border-amber-100 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-semibold text-amber-800">One-Time Holidays</span>
              <span className="ml-auto text-xs text-amber-400">{oneTimeHols.length}</span>
            </div>
            {oneTimeHols.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">No holidays added</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {oneTimeHols.map(h => (
                  <div key={h.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0 text-sm font-bold text-amber-700">
                      {new Date(h.date).getDate()}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">{h.label}</div>
                      <div className="text-xs text-gray-400">
                        {new Date(h.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                    </div>
                    <button onClick={() => dispatch({ type: 'DELETE_HOLIDAY', payload: h.id })}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-fit">
          <h3 className="font-semibold text-gray-900 mb-4">Add Holiday</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Label *</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                placeholder="e.g. Republic Day"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Type</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setForm(f => ({ ...f, recurring: false }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${!form.recurring ? 'bg-amber-500 text-white border-transparent' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}
                >
                  One-Time
                </button>
                <button
                  onClick={() => setForm(f => ({ ...f, recurring: true }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${form.recurring ? 'bg-purple-500 text-white border-transparent' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}
                >
                  Recurring
                </button>
              </div>
            </div>

            {!form.recurring ? (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
                <input
                  type="date"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Day of Week *</label>
                <select
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={form.day} onChange={e => setForm(f => ({ ...f, day: e.target.value as Day }))}
                >
                  <option value="">— Select day —</option>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            )}

            <button
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Holiday
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
