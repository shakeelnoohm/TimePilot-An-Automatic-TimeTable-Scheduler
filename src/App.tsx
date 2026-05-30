import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './store/AppContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Subjects from './pages/Subjects'
import Teachers from './pages/Teachers'
import Classes from './pages/Classes'
import Rooms from './pages/Rooms'
import TimeSlots from './pages/TimeSlots'
import Generate from './pages/Generate'
import TimetableView from './pages/TimetableView'
import Settings from './pages/Settings'
import Calendar from './pages/Calendar'
import Workload from './pages/Workload'
import Substitutes from './pages/Substitutes'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="classes" element={<Classes />} />
            <Route path="rooms" element={<Rooms />} />
            <Route path="timeslots" element={<TimeSlots />} />
            <Route path="generate" element={<Generate />} />
            <Route path="timetable/:id" element={<TimetableView />} />
            <Route path="settings" element={<Settings />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="workload" element={<Workload />} />
            <Route path="substitutes" element={<Substitutes />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
