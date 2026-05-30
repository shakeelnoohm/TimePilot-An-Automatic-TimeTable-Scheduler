import type { ClassSection, Day, Room, ScheduleEntry, Subject, Teacher, TimeSlot, Timetable } from '../types'

interface SchedulerInput {
  classes: ClassSection[]
  teachers: Teacher[]
  subjects: Subject[]
  rooms: Room[]
  slots: TimeSlot[]
  days: Day[]
  institutionName: string
}

interface SchedulerResult {
  success: boolean
  timetable?: Timetable
  warnings: string[]
}

type TeacherBusy  = Record<string, Record<Day, Set<string>>>  // teacherId -> day -> slotIds
type RoomBusy     = Record<string, Record<Day, Set<string>>>  // roomId   -> day -> slotIds
type ClassBusy    = Record<string, Record<Day, Set<string>>>  // classId  -> day -> slotIds

function initBusy<T extends string>(ids: T[], days: Day[]): Record<T, Record<Day, Set<string>>> {
  const map = {} as Record<T, Record<Day, Set<string>>>
  for (const id of ids) {
    map[id] = {} as Record<Day, Set<string>>
    for (const day of days) {
      map[id][day] = new Set<string>()
    }
  }
  return map
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function generateTimetable(input: SchedulerInput): SchedulerResult {
  const { classes, teachers, subjects, rooms, slots, days, institutionName } = input
  const warnings: string[] = []

  const teachableSlots = slots.filter(s => !s.isBreak)
  const labRooms       = rooms.filter(r => r.type === 'lab')
  const nonLabRooms    = rooms.filter(r => r.type === 'classroom' || r.type === 'hall')

  if (!classes.length)  return { success: false, warnings: ['No classes defined.'] }
  if (!teachers.length) return { success: false, warnings: ['No teachers defined.'] }
  if (!subjects.length) return { success: false, warnings: ['No subjects defined.'] }
  if (!rooms.length)    return { success: false, warnings: ['No rooms defined.'] }

  // Warn if lab subjects exist but no lab rooms
  const hasLabSubjects = subjects.some(s => s.needsLab)
  if (hasLabSubjects && labRooms.length === 0) {
    warnings.push('Some subjects need a lab but no lab rooms are defined. They will use any available room.')
  }

  // Pre-register all homeRooms in the room busy tracker
  const allTrackedRoomIds = Array.from(new Set([
    ...rooms.map(r => r.id),
    ...classes.map(c => c.homeRoomId).filter(Boolean),
  ]))

  const teacherBusy: TeacherBusy = initBusy(teachers.map(t => t.id), days)
  const roomBusy:    RoomBusy    = initBusy(allTrackedRoomIds, days)
  const classBusy:   ClassBusy   = initBusy(classes.map(c => c.id), days)
  const teacherDayCount: Record<string, Record<Day, number>> = {}
  for (const t of teachers) {
    teacherDayCount[t.id] = {} as Record<Day, number>
    for (const d of days) teacherDayCount[t.id][d] = 0
  }

  const entries: ScheduleEntry[] = []

  // Build required assignments: for each class, for each subject, N times per week
  interface Assignment { classId: string; subjectId: string; periodsLeft: number }
  const assignments: Assignment[] = []
  for (const cls of classes) {
    for (const subId of cls.subjectIds) {
      const sub = subjects.find(s => s.id === subId)
      if (!sub) continue
      assignments.push({ classId: cls.id, subjectId: subId, periodsLeft: sub.periodsPerWeek })
    }
  }

  // Try to place each assignment
  const shuffledAssignments = shuffle(assignments)
  for (const asgn of shuffledAssignments) {
    const cls = classes.find(c => c.id === asgn.classId)!
    const sub = subjects.find(s => s.id === asgn.subjectId)!
    const isLabSession = sub.needsLab

    // Teachers who can teach this subject
    const capableTeachers = teachers.filter(t => t.subjectIds.includes(asgn.subjectId))
    if (!capableTeachers.length) {
      warnings.push(`No teacher available for subject "${sub.name}" in class "${cls.name}".`)
      continue
    }

    let placed = 0
    const targetPeriods = asgn.periodsLeft
    const consecutive = sub.consecutivePeriods ?? 1
    const shuffledDays = shuffle(days)

    // Resolve teacher lock for this class+subject
    const lock = cls.teacherLocks?.find(l => l.subjectId === asgn.subjectId)
    const lockedTeacher = lock ? capableTeachers.find(t => t.id === lock.teacherId) ?? null : null

    outer:
    for (let attempt = 0; attempt < targetPeriods * 20 && placed < targetPeriods; attempt++) {
      for (const day of shuffledDays) {
        if (placed >= targetPeriods) break outer

        // For consecutive blocks, find a run of N free teaching slots in order
        const slotsForDay = teachableSlots
        for (let si = 0; si <= slotsForDay.length - consecutive; si++) {
          const block = slotsForDay.slice(si, si + consecutive)

          // All slots in block must be free for the class
          if (block.some(slot => classBusy[asgn.classId][day].has(slot.id))) continue

          // Find available teacher (locked first, then any capable)
          let chosenTeacher: Teacher | null = null
          const candidates = lockedTeacher ? [lockedTeacher] : shuffle(capableTeachers)
          for (const teacher of candidates) {
            if (!teacher.availableDays.includes(day)) continue
            if (block.some(slot => teacherBusy[teacher.id][day].has(slot.id))) continue
            if (teacherDayCount[teacher.id][day] + consecutive > teacher.maxPeriodsPerDay) continue
            chosenTeacher = teacher
            break
          }
          if (!chosenTeacher) continue

          // Resolve room for the whole block (all slots must be free)
          let chosenRoomId: string | null = null
          const sessionType: 'class' | 'lab' = isLabSession ? 'lab' : 'class'

          if (isLabSession) {
            const pool = labRooms.length > 0 ? labRooms : nonLabRooms.length > 0 ? nonLabRooms : rooms
            // Lab room must be free for ALL slots in the block
            const availableLab = pool.find(r =>
              block.every(sl => !roomBusy[r.id]?.[day]?.has(sl.id))
            )
            if (!availableLab) continue
            chosenRoomId = availableLab.id
          } else {
            const homeId = cls.homeRoomId
            if (homeId) {
              if (block.some(sl => roomBusy[homeId]?.[day]?.has(sl.id))) continue
              chosenRoomId = homeId
            } else {
              const available = (nonLabRooms.length > 0 ? nonLabRooms : rooms).find(r =>
                block.every(sl => !roomBusy[r.id][day].has(sl.id))
              )
              if (!available) continue
              chosenRoomId = available.id
            }
          }

          if (!chosenRoomId) continue

          // Mark ALL slots in block as busy, push one entry per slot
          for (const sl of block) {
            teacherBusy[chosenTeacher.id][day].add(sl.id)
            if (roomBusy[chosenRoomId]) roomBusy[chosenRoomId][day].add(sl.id)
            classBusy[asgn.classId][day].add(sl.id)
            entries.push({
              day,
              slotId: sl.id,
              subjectId: asgn.subjectId,
              teacherId: chosenTeacher.id,
              roomId: chosenRoomId,
              classId: asgn.classId,
              sessionType,
            })
          }
          teacherDayCount[chosenTeacher.id][day] += consecutive
          placed += consecutive
          break
        }
      }
    }
    if (placed < targetPeriods) {
      warnings.push(
        `Could only place ${placed}/${targetPeriods} periods for "${sub.name}" in class "${cls.name}".`
      )
    }
  }

  const timetable: Timetable = {
    id: `tt_${Date.now()}`,
    generatedAt: new Date().toISOString(),
    institutionName,
    entries,
    days,
    slots,
  }

  return { success: true, timetable, warnings }
}
