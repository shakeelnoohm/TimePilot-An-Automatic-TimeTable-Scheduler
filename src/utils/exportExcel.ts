import * as XLSX from 'xlsx'
import type { Timetable, Subject, Teacher, Room, ClassSection, TimeSlot } from '../types'

interface ExportMaps {
  subjects: Record<string, Subject>
  teachers: Record<string, Teacher>
  rooms: Record<string, Room>
  classes: Record<string, ClassSection>
}

export function exportTimetableToExcel(
  timetable: Timetable,
  maps: ExportMaps
) {
  const wb = XLSX.utils.book_new()
  const teachableSlots = timetable.slots.filter(s => !s.isBreak)

  // One sheet per class
  const classIds = Array.from(new Set(timetable.entries.map(e => e.classId)))
  for (const classId of classIds) {
    const cls = maps.classes[classId]
    if (!cls) continue

    const header = ['Period / Day', ...timetable.days]
    const rows: string[][] = [header]

    for (const slot of timetable.slots) {
      if (slot.isBreak) {
        rows.push([slot.label, ...timetable.days.map(() => '--- BREAK ---')])
        continue
      }
      const row = [slot.label]
      for (const day of timetable.days) {
        const entry = timetable.entries.find(
          e => e.classId === classId && e.day === day && e.slotId === slot.id
        )
        if (!entry) { row.push(''); continue }
        const sub = maps.subjects[entry.subjectId]
        const teacher = maps.teachers[entry.teacherId]
        const room = maps.rooms[entry.roomId]
        row.push(`${sub?.name ?? '?'}\n${teacher?.name ?? ''}\n${room?.name ?? ''}`)
      }
      rows.push(row)
    }

    const ws = XLSX.utils.aoa_to_sheet(rows)
    ws['!cols'] = [{ wch: 18 }, ...timetable.days.map(() => ({ wch: 22 }))]
    XLSX.utils.book_append_sheet(wb, ws, cls.name.replace(/[^a-zA-Z0-9\-]/g, '_').slice(0, 31))
  }

  // One sheet per teacher
  const teacherIds = Array.from(new Set(timetable.entries.map(e => e.teacherId)))
  for (const teacherId of teacherIds) {
    const teacher = maps.teachers[teacherId]
    if (!teacher) continue

    const header = ['Period / Day', ...timetable.days]
    const rows: string[][] = [header]

    for (const slot of timetable.slots) {
      if (slot.isBreak) {
        rows.push([slot.label, ...timetable.days.map(() => '--- BREAK ---')])
        continue
      }
      const row = [slot.label]
      for (const day of timetable.days) {
        const entry = timetable.entries.find(
          e => e.teacherId === teacherId && e.day === day && e.slotId === slot.id
        )
        if (!entry) { row.push(''); continue }
        const sub = maps.subjects[entry.subjectId]
        const cls = maps.classes[entry.classId]
        const room = maps.rooms[entry.roomId]
        row.push(`${sub?.name ?? '?'}\nClass ${cls?.name ?? ''}\n${room?.name ?? ''}`)
      }
      rows.push(row)
    }

    const ws = XLSX.utils.aoa_to_sheet(rows)
    ws['!cols'] = [{ wch: 18 }, ...timetable.days.map(() => ({ wch: 22 }))]
    const sheetName = `T_${teacher.name.split(' ').pop() ?? teacherId}`.slice(0, 31)
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
  }

  XLSX.writeFile(wb, `Timetable_${new Date().toISOString().slice(0, 10)}.xlsx`)
}
