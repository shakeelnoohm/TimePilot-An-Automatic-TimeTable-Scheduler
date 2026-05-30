export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'

export interface TimeSlot {
  id: string
  label: string      // e.g. "8:00 - 8:45"
  startTime: string  // "08:00"
  endTime: string    // "08:45"
  isBreak: boolean
}

export interface Subject {
  id: string
  name: string
  code: string
  color: string      // tailwind bg color class
  periodsPerWeek: number
  needsLab: boolean  // true = students go to lab; false = teacher comes to class
  consecutivePeriods: number // 1 = normal, 2 = double, 3 = triple block
}

export interface Teacher {
  id: string
  name: string
  subjectIds: string[]
  availableDays: Day[]
  maxPeriodsPerDay: number
}

export interface ClassSection {
  id: string
  name: string       // e.g. "10-A"
  grade: string      // e.g. "10"
  section: string    // e.g. "A"
  subjectIds: string[]
  homeRoomId: string // the fixed classroom this class belongs to
  teacherLocks: { subjectId: string; teacherId: string }[] // locked teacher per subject
}

export interface HolidayEntry {
  id: string
  date: string       // ISO date string "YYYY-MM-DD"
  label: string
  recurring: boolean // true = same day every week (e.g. Sunday)
  day?: Day          // used when recurring = true
}

export interface SubstituteEntry {
  id: string
  date: string       // ISO date "YYYY-MM-DD"
  absentTeacherId: string
  slotId: string
  classId: string
  substituteTeacherId: string
}

export interface Room {
  id: string
  name: string
  capacity: number
  type: 'classroom' | 'lab' | 'hall'
}

export interface ScheduleEntry {
  day: Day
  slotId: string
  subjectId: string
  teacherId: string
  roomId: string
  classId: string
  sessionType: 'class' | 'lab'  // class = teacher travels to homeRoom, lab = students go to lab
}

export interface Timetable {
  id: string
  generatedAt: string
  institutionName: string
  entries: ScheduleEntry[]
  days: Day[]
  slots: TimeSlot[]
}

export interface AppSettings {
  institutionName: string
  institutionType: 'school' | 'college'
  workingDays: Day[]
}
