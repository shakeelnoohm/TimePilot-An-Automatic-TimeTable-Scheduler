# TimePilot — Automatic Timetable Scheduler

An intelligent, constraint-based timetable scheduler for schools and colleges. Built with React, TypeScript, Vite, and TailwindCSS.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

> **Quick start:** Click **Load Demo Data** in the sidebar to populate a full sample school, then hit **Generate**.

---

## Workflow

1. **Settings** — Set institution name and working days
2. **Subjects** — Add subjects with color, periods/week, session type (class/lab), and block size
3. **Teachers** — Assign subjects, availability days, and max periods/day
4. **Classes** — Create sections (e.g. 10-A), assign home room, subjects, and teacher locks
5. **Rooms** — Add classrooms, labs, and halls
6. **Time Slots** — Adjust periods and breaks (10 defaults provided)
7. **Generate** — One-click scheduling with warnings
8. **View** — Switch between class-view and teacher-view, export to Excel or Print
9. **Workload** — Review teacher utilisation after generation
10. **Substitutes** — Log absent teachers and assign substitutes
11. **Calendar** — Mark holidays and recurring off-days

---

## Features

### Setup
| Feature | Description |
|---|---|
| Subjects | Name, code, color, periods/week |
| Session Type | Normal class (teacher travels to class) or Lab (students travel to lab) |
| Consecutive Blocks | Single / Double / Triple back-to-back periods per subject |
| Teachers | Subject assignments, available days, max periods/day |
| Teacher Locks | Pin a specific teacher to a class-subject pair permanently |
| Classes | Grade + section, home room, subject list |
| Home Room | Fixed classroom per class — teacher travels to it for normal sessions |
| Rooms | Classrooms, Labs, Halls with capacity |
| Time Slots | Configurable periods and break slots, reorderable |

### Scheduling
| Feature | Description |
|---|---|
| Constraint Solver | Greedy constraint-based algorithm |
| No double-booking | Teachers, rooms, and classes are never double-booked |
| Lab room pool | Lab subjects auto-booked from the lab room pool |
| Consecutive placement | Double/triple subjects placed as guaranteed blocks |
| Teacher locks | Locked teachers always assigned to their pinned class-subject |
| Teacher availability | Respects available days and max periods/day |
| Warnings | Reports under-placed subjects and missing constraints |

### Timetable View
| Feature | Description |
|---|---|
| Class view | Full week grid per class with subject, teacher, room |
| Teacher view | Full week grid per teacher with subject, class, room |
| Session icons | 📖 normal class · 🧪 lab session |
| Excel export | `.xlsx` download with one sheet per class + one per teacher |
| Print | Print-ready CSS, sidebar hidden automatically |

### Admin Tools
| Feature | Description |
|---|---|
| Teacher Workload | Bar chart per teacher: assigned vs max, day breakdown, status badges |
| Substitute Teachers | Log absences, auto-detect affected periods, assign substitutes |
| Academic Calendar | One-time holidays and recurring weekly off-days |
| Demo Data Seeder | One-click load of a full sample school (4 classes, 7 teachers, 8 subjects) |
| Settings | Institution name, type (school/college), working days, data reset |

---

## Scheduling Constraints

- No teacher double-booking across any class
- No room double-booking (home rooms and lab rooms tracked separately)
- No class double-booking
- Teacher availability days respected
- Max periods per teacher per day enforced
- Break slots skipped automatically
- Lab subjects only placed in lab rooms (with fallback)
- Consecutive blocks placed on the same day without gaps
- Teacher locks always honoured over random assignment

---

## Tech Stack

- **React 18** + TypeScript
- **Vite 5** — dev server + build
- **TailwindCSS 3** — styling
- **React Router 6** — SPA routing
- **Lucide React** — icons
- **xlsx** — Excel export
- **localStorage** — all data persisted locally, no backend needed

---

## Project Structure

```
src/
├── types/index.ts          ← all data models
├── store/AppContext.tsx     ← global state + localStorage
├── scheduler/generator.ts  ← constraint-based algorithm
├── data/demoData.ts        ← sample school data
├── utils/exportExcel.ts    ← xlsx export utility
├── components/             ← Layout, Modal, PageHeader, Badge
└── pages/
    ├── Dashboard.tsx
    ├── Subjects.tsx
    ├── Teachers.tsx
    ├── Classes.tsx
    ├── Rooms.tsx
    ├── TimeSlots.tsx
    ├── Generate.tsx
    ├── TimetableView.tsx
    ├── Workload.tsx
    ├── Substitutes.tsx
    ├── Calendar.tsx
    └── Settings.tsx
```
