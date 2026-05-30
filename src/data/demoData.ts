import type { Subject, Teacher, ClassSection, Room, TimeSlot, AppSettings } from '../types'

const DEFAULT_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const

export const DEMO_SLOTS: TimeSlot[] = [
  { id: 's1', label: '8:00 - 8:45',   startTime: '08:00', endTime: '08:45', isBreak: false },
  { id: 's2', label: '8:45 - 9:30',   startTime: '08:45', endTime: '09:30', isBreak: false },
  { id: 's3', label: '9:30 - 10:15',  startTime: '09:30', endTime: '10:15', isBreak: false },
  { id: 's4', label: '10:15 - 10:30', startTime: '10:15', endTime: '10:30', isBreak: true  },
  { id: 's5', label: '10:30 - 11:15', startTime: '10:30', endTime: '11:15', isBreak: false },
  { id: 's6', label: '11:15 - 12:00', startTime: '11:15', endTime: '12:00', isBreak: false },
  { id: 's7', label: '12:00 - 12:45', startTime: '12:00', endTime: '12:45', isBreak: false },
  { id: 's8', label: '12:45 - 1:30',  startTime: '12:45', endTime: '13:30', isBreak: true  },
  { id: 's9', label: '1:30 - 2:15',   startTime: '13:30', endTime: '14:15', isBreak: false },
  { id: 's10',label: '2:15 - 3:00',   startTime: '14:15', endTime: '15:00', isBreak: false },
]

export const DEMO_SETTINGS: AppSettings = {
  institutionName: 'Springfield High School',
  institutionType: 'school',
  workingDays: [...DEFAULT_DAYS],
}

export const DEMO_SUBJECTS: Subject[] = [
  { id: 'sub1', name: 'Mathematics',   code: 'MATH', color: 'bg-blue-500',    periodsPerWeek: 5, needsLab: false, consecutivePeriods: 1 },
  { id: 'sub2', name: 'Physics',       code: 'PHY',  color: 'bg-purple-500',  periodsPerWeek: 4, needsLab: false, consecutivePeriods: 1 },
  { id: 'sub3', name: 'Physics Lab',   code: 'PHYL', color: 'bg-purple-700',  periodsPerWeek: 2, needsLab: true,  consecutivePeriods: 2 },
  { id: 'sub4', name: 'Chemistry',     code: 'CHEM', color: 'bg-emerald-500', periodsPerWeek: 4, needsLab: false, consecutivePeriods: 1 },
  { id: 'sub5', name: 'Chemistry Lab', code: 'CHML', color: 'bg-emerald-700', periodsPerWeek: 2, needsLab: true,  consecutivePeriods: 2 },
  { id: 'sub6', name: 'English',       code: 'ENG',  color: 'bg-orange-500',  periodsPerWeek: 5, needsLab: false, consecutivePeriods: 1 },
  { id: 'sub7', name: 'History',       code: 'HIST', color: 'bg-amber-500',   periodsPerWeek: 3, needsLab: false, consecutivePeriods: 1 },
  { id: 'sub8', name: 'Computer Sci.', code: 'CS',   color: 'bg-indigo-500',  periodsPerWeek: 3, needsLab: true,  consecutivePeriods: 2 },
]

export const DEMO_ROOMS: Room[] = [
  { id: 'r1', name: 'Room 101', capacity: 40, type: 'classroom' },
  { id: 'r2', name: 'Room 102', capacity: 40, type: 'classroom' },
  { id: 'r3', name: 'Room 103', capacity: 40, type: 'classroom' },
  { id: 'r4', name: 'Room 104', capacity: 40, type: 'classroom' },
  { id: 'r5', name: 'Physics Lab', capacity: 30, type: 'lab' },
  { id: 'r6', name: 'Chemistry Lab', capacity: 30, type: 'lab' },
  { id: 'r7', name: 'Computer Lab', capacity: 35, type: 'lab' },
]

export const DEMO_TEACHERS: Teacher[] = [
  { id: 't1', name: 'Mr. Ramesh Kumar',   subjectIds: ['sub1'],               availableDays: [...DEFAULT_DAYS], maxPeriodsPerDay: 5 },
  { id: 't2', name: 'Mrs. Priya Sharma',  subjectIds: ['sub2', 'sub3'],       availableDays: [...DEFAULT_DAYS], maxPeriodsPerDay: 5 },
  { id: 't3', name: 'Mr. Arun Nair',      subjectIds: ['sub4', 'sub5'],       availableDays: [...DEFAULT_DAYS], maxPeriodsPerDay: 5 },
  { id: 't4', name: 'Ms. Divya Menon',    subjectIds: ['sub6'],               availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], maxPeriodsPerDay: 5 },
  { id: 't5', name: 'Mr. Suresh Pillai',  subjectIds: ['sub7'],               availableDays: [...DEFAULT_DAYS], maxPeriodsPerDay: 4 },
  { id: 't6', name: 'Ms. Anitha Rajan',   subjectIds: ['sub8'],               availableDays: [...DEFAULT_DAYS], maxPeriodsPerDay: 4 },
  { id: 't7', name: 'Mr. Vijay Thomas',   subjectIds: ['sub1', 'sub7'],       availableDays: [...DEFAULT_DAYS], maxPeriodsPerDay: 5 },
]

export const DEMO_CLASSES: ClassSection[] = [
  {
    id: 'c1', name: '10-A', grade: '10', section: 'A',
    subjectIds: ['sub1', 'sub2', 'sub3', 'sub4', 'sub5', 'sub6', 'sub7'],
    homeRoomId: 'r1', teacherLocks: [{ subjectId: 'sub1', teacherId: 't1' }],
  },
  {
    id: 'c2', name: '10-B', grade: '10', section: 'B',
    subjectIds: ['sub1', 'sub2', 'sub3', 'sub4', 'sub5', 'sub6', 'sub7'],
    homeRoomId: 'r2', teacherLocks: [{ subjectId: 'sub1', teacherId: 't7' }],
  },
  {
    id: 'c3', name: '11-A', grade: '11', section: 'A',
    subjectIds: ['sub1', 'sub2', 'sub3', 'sub6', 'sub8'],
    homeRoomId: 'r3', teacherLocks: [],
  },
  {
    id: 'c4', name: '11-B', grade: '11', section: 'B',
    subjectIds: ['sub1', 'sub4', 'sub5', 'sub6', 'sub8'],
    homeRoomId: 'r4', teacherLocks: [],
  },
]
