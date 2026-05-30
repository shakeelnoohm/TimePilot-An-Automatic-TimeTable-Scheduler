import React, { createContext, useContext, useEffect, useReducer } from 'react'
import type { Subject, Teacher, ClassSection, Room, TimeSlot, Timetable, AppSettings, Day, HolidayEntry, SubstituteEntry } from '../types'

const DEFAULT_SLOTS: TimeSlot[] = [
  { id: 's1', label: '8:00 - 8:45',  startTime: '08:00', endTime: '08:45', isBreak: false },
  { id: 's2', label: '8:45 - 9:30',  startTime: '08:45', endTime: '09:30', isBreak: false },
  { id: 's3', label: '9:30 - 10:15', startTime: '09:30', endTime: '10:15', isBreak: false },
  { id: 's4', label: '10:15 - 10:30',startTime: '10:15', endTime: '10:30', isBreak: true  },
  { id: 's5', label: '10:30 - 11:15',startTime: '10:30', endTime: '11:15', isBreak: false },
  { id: 's6', label: '11:15 - 12:00',startTime: '11:15', endTime: '12:00', isBreak: false },
  { id: 's7', label: '12:00 - 12:45',startTime: '12:00', endTime: '12:45', isBreak: false },
  { id: 's8', label: '12:45 - 1:30', startTime: '12:45', endTime: '13:30', isBreak: true  },
  { id: 's9', label: '1:30 - 2:15',  startTime: '13:30', endTime: '14:15', isBreak: false },
  { id: 's10',label: '2:15 - 3:00',  startTime: '14:15', endTime: '15:00', isBreak: false },
]

const DEFAULT_DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

interface AppState {
  settings: AppSettings
  subjects: Subject[]
  teachers: Teacher[]
  classes: ClassSection[]
  rooms: Room[]
  slots: TimeSlot[]
  timetables: Timetable[]
  holidays: HolidayEntry[]
  substitutes: SubstituteEntry[]
}

type Action =
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'ADD_SUBJECT'; payload: Subject }
  | { type: 'UPDATE_SUBJECT'; payload: Subject }
  | { type: 'DELETE_SUBJECT'; payload: string }
  | { type: 'ADD_TEACHER'; payload: Teacher }
  | { type: 'UPDATE_TEACHER'; payload: Teacher }
  | { type: 'DELETE_TEACHER'; payload: string }
  | { type: 'ADD_CLASS'; payload: ClassSection }
  | { type: 'UPDATE_CLASS'; payload: ClassSection }
  | { type: 'DELETE_CLASS'; payload: string }
  | { type: 'ADD_ROOM'; payload: Room }
  | { type: 'UPDATE_ROOM'; payload: Room }
  | { type: 'DELETE_ROOM'; payload: string }
  | { type: 'SET_SLOTS'; payload: TimeSlot[] }
  | { type: 'ADD_TIMETABLE'; payload: Timetable }
  | { type: 'DELETE_TIMETABLE'; payload: string }
  | { type: 'ADD_HOLIDAY'; payload: HolidayEntry }
  | { type: 'DELETE_HOLIDAY'; payload: string }
  | { type: 'ADD_SUBSTITUTE'; payload: SubstituteEntry }
  | { type: 'DELETE_SUBSTITUTE'; payload: string }
  | { type: 'LOAD_DEMO'; payload: AppState }
  | { type: 'LOAD_STATE'; payload: AppState }

const initialState: AppState = {
  settings: {
    institutionName: 'My Institution',
    institutionType: 'school',
    workingDays: DEFAULT_DAYS,
  },
  subjects: [],
  teachers: [],
  classes: [],
  rooms: [],
  slots: DEFAULT_SLOTS,
  timetables: [],
  holidays: [],
  substitutes: [],
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE': return action.payload
    case 'SET_SETTINGS': return { ...state, settings: action.payload }
    case 'ADD_SUBJECT': return { ...state, subjects: [...state.subjects, action.payload] }
    case 'UPDATE_SUBJECT': return { ...state, subjects: state.subjects.map(s => s.id === action.payload.id ? action.payload : s) }
    case 'DELETE_SUBJECT': return { ...state, subjects: state.subjects.filter(s => s.id !== action.payload) }
    case 'ADD_TEACHER': return { ...state, teachers: [...state.teachers, action.payload] }
    case 'UPDATE_TEACHER': return { ...state, teachers: state.teachers.map(t => t.id === action.payload.id ? action.payload : t) }
    case 'DELETE_TEACHER': return { ...state, teachers: state.teachers.filter(t => t.id !== action.payload) }
    case 'ADD_CLASS': return { ...state, classes: [...state.classes, action.payload] }
    case 'UPDATE_CLASS': return { ...state, classes: state.classes.map(c => c.id === action.payload.id ? action.payload : c) }
    case 'DELETE_CLASS': return { ...state, classes: state.classes.filter(c => c.id !== action.payload) }
    case 'ADD_ROOM': return { ...state, rooms: [...state.rooms, action.payload] }
    case 'UPDATE_ROOM': return { ...state, rooms: state.rooms.map(r => r.id === action.payload.id ? action.payload : r) }
    case 'DELETE_ROOM': return { ...state, rooms: state.rooms.filter(r => r.id !== action.payload) }
    case 'SET_SLOTS': return { ...state, slots: action.payload }
    case 'ADD_TIMETABLE': return { ...state, timetables: [action.payload, ...state.timetables] }
    case 'DELETE_TIMETABLE': return { ...state, timetables: state.timetables.filter(t => t.id !== action.payload) }
    case 'ADD_HOLIDAY': return { ...state, holidays: [...(state.holidays ?? []), action.payload] }
    case 'DELETE_HOLIDAY': return { ...state, holidays: (state.holidays ?? []).filter(h => h.id !== action.payload) }
    case 'ADD_SUBSTITUTE': return { ...state, substitutes: [...(state.substitutes ?? []), action.payload] }
    case 'DELETE_SUBSTITUTE': return { ...state, substitutes: (state.substitutes ?? []).filter(s => s.id !== action.payload) }
    case 'LOAD_DEMO': return action.payload
    default: return state
  }
}

interface AppContextValue {
  state: AppState
  dispatch: React.Dispatch<Action>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem('timepilot_state')
      return saved ? JSON.parse(saved) : init
    } catch {
      return init
    }
  })

  useEffect(() => {
    localStorage.setItem('timepilot_state', JSON.stringify(state))
  }, [state])

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
