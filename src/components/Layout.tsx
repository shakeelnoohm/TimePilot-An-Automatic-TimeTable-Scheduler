import { NavLink, Outlet } from 'react-router-dom'
import { Calendar, Users, BookOpen, Building2, Settings, Home, Clock, BarChart3, UserX, CalendarDays, Zap } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { DEMO_SUBJECTS, DEMO_TEACHERS, DEMO_CLASSES, DEMO_ROOMS, DEMO_SLOTS, DEMO_SETTINGS } from '../data/demoData'
import clsx from 'clsx'

const navItems = [
  { to: '/',            label: 'Dashboard',    icon: Home,        group: 'main' },
  { to: '/subjects',    label: 'Subjects',     icon: BookOpen,    group: 'setup' },
  { to: '/teachers',    label: 'Teachers',     icon: Users,       group: 'setup' },
  { to: '/classes',     label: 'Classes',      icon: Building2,   group: 'setup' },
  { to: '/rooms',       label: 'Rooms',        icon: Building2,   group: 'setup' },
  { to: '/timeslots',   label: 'Time Slots',   icon: Clock,       group: 'setup' },
  { to: '/generate',    label: 'Generate',     icon: Calendar,    group: 'timetable' },
  { to: '/workload',    label: 'Workload',     icon: BarChart3,   group: 'timetable' },
  { to: '/substitutes', label: 'Substitutes',  icon: UserX,       group: 'admin' },
  { to: '/calendar',    label: 'Calendar',     icon: CalendarDays,group: 'admin' },
  { to: '/settings',    label: 'Settings',     icon: Settings,    group: 'admin' },
]

const groupLabels: Record<string, string> = {
  main: '',
  setup: 'SETUP',
  timetable: 'TIMETABLE',
  admin: 'ADMIN',
}

export default function Layout() {
  const { state, dispatch } = useApp()

  function loadDemo() {
    if (!confirm('Load demo data? This will replace all existing data.')) return
    dispatch({
      type: 'LOAD_DEMO',
      payload: {
        settings: DEMO_SETTINGS,
        subjects: DEMO_SUBJECTS,
        teachers: DEMO_TEACHERS,
        classes: DEMO_CLASSES,
        rooms: DEMO_ROOMS,
        slots: DEMO_SLOTS,
        timetables: [],
        holidays: [],
        substitutes: [],
      }
    })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="no-print w-64 flex-shrink-0 bg-gradient-to-b from-blue-900 to-blue-800 text-white flex flex-col shadow-xl">
        <div className="p-5 border-b border-blue-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">TimePilot</h1>
              <p className="text-blue-300 text-xs">Timetable Scheduler</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-blue-200 truncate">{state.settings.institutionName}</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3">
          {(['main', 'setup', 'timetable', 'admin'] as const).map(group => {
            const items = navItems.filter(n => n.group === group)
            return (
              <div key={group} className="mb-2">
                {groupLabels[group] && (
                  <div className="px-3 py-1.5 text-[10px] font-bold tracking-widest text-blue-400 uppercase">
                    {groupLabels[group]}
                  </div>
                )}
                <div className="space-y-0.5">
                  {items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === '/'}
                      className={({ isActive }) =>
                        clsx(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                          isActive
                            ? 'bg-white/20 text-white shadow-sm'
                            : 'text-blue-200 hover:bg-white/10 hover:text-white'
                        )
                      }
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )
          })}
        </nav>

        <div className="p-4 border-t border-blue-700 space-y-2">
          <button
            onClick={loadDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 text-blue-200 hover:bg-white/20 hover:text-white transition-all"
          >
            <Zap className="w-3.5 h-3.5" /> Load Demo Data
          </button>
          <div className="text-xs text-blue-400 text-center">
            v1.1.0 — {state.settings.institutionType === 'school' ? 'School' : 'College'} Mode
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
