import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Printer, ArrowLeft, ChevronDown, FileSpreadsheet } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { exportTimetableToExcel } from '../utils/exportExcel'
import type { Day, ScheduleEntry } from '../types'

export default function TimetableView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { state } = useApp()
  const [selectedClass, setSelectedClass] = useState<string>('all')
  const [selectedTeacher, setSelectedTeacher] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'class' | 'teacher'>('class')

  const timetable = state.timetables.find(t => t.id === id)

  if (!timetable) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Timetable not found.</p>
        <button onClick={() => navigate('/generate')} className="mt-4 text-blue-600 underline text-sm">Back to Generate</button>
      </div>
    )
  }

  const subjectMap = Object.fromEntries(state.subjects.map(s => [s.id, s]))
  const teacherMap = Object.fromEntries(state.teachers.map(t => [t.id, t]))
  const roomMap = Object.fromEntries(state.rooms.map(r => [r.id, r]))
  const classMap = Object.fromEntries(state.classes.map(c => [c.id, c]))

  const teachableSlots = timetable.slots.filter(s => !s.isBreak)
  const allSlots = timetable.slots

  function getCell(day: Day, slotId: string, filterClassId?: string, filterTeacherId?: string): ScheduleEntry | undefined {
    return timetable!.entries.find(e =>
      e.day === day &&
      e.slotId === slotId &&
      (filterClassId ? e.classId === filterClassId : true) &&
      (filterTeacherId ? e.teacherId === filterTeacherId : true)
    )
  }

  const displayClasses = viewMode === 'class'
    ? (selectedClass === 'all' ? state.classes : state.classes.filter(c => c.id === selectedClass))
    : []

  const displayTeachers = viewMode === 'teacher'
    ? (selectedTeacher === 'all' ? state.teachers : state.teachers.filter(t => t.id === selectedTeacher))
    : []

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 no-print">
        <button onClick={() => navigate('/generate')} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-900">{timetable.institutionName} — Timetable</h2>
          <p className="text-sm text-gray-400">
            Generated: {new Date(timetable.generatedAt).toLocaleString('en-IN')} · {timetable.entries.length} periods
          </p>
        </div>
        <button
          onClick={() => exportTimetableToExcel(timetable, { subjects: subjectMap, teachers: teacherMap, rooms: roomMap, classes: classMap })}
          className="inline-flex items-center gap-2 border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4" /> Export Excel
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <Printer className="w-4 h-4" /> Print
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6 no-print">
        <div className="flex rounded-xl border border-gray-200 overflow-hidden">
          <button
            onClick={() => setViewMode('class')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${viewMode === 'class' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            By Class
          </button>
          <button
            onClick={() => setViewMode('teacher')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${viewMode === 'teacher' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            By Teacher
          </button>
        </div>

        {viewMode === 'class' && (
          <div className="relative">
            <select
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
              className="appearance-none border border-gray-200 rounded-xl px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">All Classes</option>
              {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        )}

        {viewMode === 'teacher' && (
          <div className="relative">
            <select
              value={selectedTeacher}
              onChange={e => setSelectedTeacher(e.target.value)}
              className="appearance-none border border-gray-200 rounded-xl px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">All Teachers</option>
              {state.teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        )}
      </div>

      {/* Timetable grid(s) */}
      <div className="space-y-8">
        {viewMode === 'class' && displayClasses.map(cls => (
          <div key={cls.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 bg-blue-50 border-b border-blue-100">
              <h3 className="font-semibold text-blue-900">Class {cls.name}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap w-32">Time</th>
                    {timetable.days.map(day => (
                      <th key={day} className="text-center px-3 py-3 font-medium text-gray-600 whitespace-nowrap">{day}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allSlots.map(slot => (
                    <tr key={slot.id} className={`border-t border-gray-50 ${slot.isBreak ? 'bg-amber-50' : ''}`}>
                      <td className="px-4 py-2 text-xs text-gray-500 whitespace-nowrap font-medium">
                        {slot.isBreak ? '☕' : ''} {slot.label}
                      </td>
                      {slot.isBreak
                        ? <td colSpan={timetable.days.length} className="px-3 py-2 text-center text-xs text-amber-600 font-medium">Break</td>
                        : timetable.days.map(day => {
                          const entry = getCell(day, slot.id, cls.id)
                          const sub = entry ? subjectMap[entry.subjectId] : null
                          const teacher = entry ? teacherMap[entry.teacherId] : null
                          const isLab = entry?.sessionType === 'lab'
                          return (
                            <td key={day} className="px-2 py-1.5 text-center">
                              {sub ? (
                                <div className={`rounded-lg px-2 py-1.5 text-white text-xs ${sub.color}`}>
                                  <div className="font-semibold flex items-center justify-center gap-1">
                                    {isLab ? '🧪' : '📖'} {sub.name}
                                  </div>
                                  <div className="opacity-80 text-[10px]">{teacher?.name}</div>
                                  <div className="opacity-70 text-[10px]">
                                    {isLab ? '→ ' : ''}{roomMap[entry!.roomId]?.name}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-gray-200 text-xs">—</div>
                              )}
                            </td>
                          )
                        })
                      }
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        {viewMode === 'teacher' && displayTeachers.map(teacher => (
          <div key={teacher.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 bg-purple-50 border-b border-purple-100">
              <h3 className="font-semibold text-purple-900">{teacher.name}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap w-32">Time</th>
                    {timetable.days.map(day => (
                      <th key={day} className="text-center px-3 py-3 font-medium text-gray-600 whitespace-nowrap">{day}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allSlots.map(slot => (
                    <tr key={slot.id} className={`border-t border-gray-50 ${slot.isBreak ? 'bg-amber-50' : ''}`}>
                      <td className="px-4 py-2 text-xs text-gray-500 whitespace-nowrap font-medium">
                        {slot.isBreak ? '☕' : ''} {slot.label}
                      </td>
                      {slot.isBreak
                        ? <td colSpan={timetable.days.length} className="px-3 py-2 text-center text-xs text-amber-600 font-medium">Break</td>
                        : timetable.days.map(day => {
                          const entry = getCell(day, slot.id, undefined, teacher.id)
                          const sub = entry ? subjectMap[entry.subjectId] : null
                          const cls2 = entry ? classMap[entry.classId] : null
                          const isLab2 = entry?.sessionType === 'lab'
                          return (
                            <td key={day} className="px-2 py-1.5 text-center">
                              {sub ? (
                                <div className={`rounded-lg px-2 py-1.5 text-white text-xs ${sub.color}`}>
                                  <div className="font-semibold flex items-center justify-center gap-1">
                                    {isLab2 ? '🧪' : '📖'} {sub.name}
                                  </div>
                                  <div className="opacity-80 text-[10px]">Class {cls2?.name}</div>
                                  <div className="opacity-70 text-[10px]">
                                    {isLab2 ? '→ Lab: ' : '→ '}{roomMap[entry!.roomId]?.name}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-gray-200 text-xs">—</div>
                              )}
                            </td>
                          )
                        })
                      }
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
