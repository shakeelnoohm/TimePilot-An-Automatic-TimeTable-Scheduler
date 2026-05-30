import { useState } from 'react'
import { Save, RotateCcw } from 'lucide-react'
import { useApp } from '../store/AppContext'
import type { Day, AppSettings } from '../types'
import PageHeader from '../components/PageHeader'

const ALL_DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Settings() {
  const { state, dispatch } = useApp()
  const [form, setForm] = useState<AppSettings>({ ...state.settings })
  const [saved, setSaved] = useState(false)

  function toggleDay(day: Day) {
    setForm(f => ({
      ...f,
      workingDays: f.workingDays.includes(day)
        ? f.workingDays.filter(d => d !== day)
        : [...f.workingDays, day]
    }))
  }

  function handleSave() {
    dispatch({ type: 'SET_SETTINGS', payload: form })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleReset() {
    if (confirm('Reset ALL data? This will delete all subjects, teachers, classes, rooms, and timetables.')) {
      localStorage.removeItem('timepilot_state')
      window.location.reload()
    }
  }

  return (
    <div className="p-8">
      <PageHeader
        title="Settings"
        subtitle="Configure institution details and working days"
      />

      <div className="max-w-xl space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Institution</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Institution Name</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.institutionName}
                onChange={e => setForm(f => ({ ...f, institutionName: e.target.value }))}
                placeholder="e.g. Springfield High School"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Institution Type</label>
              <div className="flex gap-3">
                {(['school', 'college'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setForm(f => ({ ...f, institutionType: type }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                      form.institutionType === type
                        ? 'bg-blue-600 text-white border-transparent'
                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Working Days</h3>
          <div className="flex flex-wrap gap-2">
            {ALL_DAYS.map(day => (
              <button
                key={day}
                onClick={() => toggleDay(day)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                  form.workingDays.includes(day)
                    ? 'bg-blue-600 text-white border-transparent'
                    : 'border-gray-200 text-gray-600 hover:border-gray-400'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">{form.workingDays.length} day(s) selected</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>

        <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
          <h3 className="font-semibold text-red-800 mb-1">Danger Zone</h3>
          <p className="text-sm text-red-600 mb-3">This will permanently delete all your data.</p>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset All Data
          </button>
        </div>
      </div>
    </div>
  )
}
