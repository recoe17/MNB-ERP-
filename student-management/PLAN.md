# MNB School Management System - Implementation Plan

## Architecture Overview
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **State:** React Context (demo) → can migrate to DB later
- **Auth:** Mock role-based (admin, teacher, parent, finance)

## Route Structure
```
/                    → Login / Role selection (demo)
/dashboard           → Main dashboard (role-based)
/admin               → Administration module
/students            → Student management
/finance             → Finance module (fees, payments)
/teacher             → Teacher portal
/parent              → Parent portal
/exams               → Examination management
/reports             → Reports & analytics
/timetable           → Timetable
```

## Implementation Phases

### Phase 1: Foundation ✅
- Dashboard layout with sidebar navigation
- Mock auth with role switching
- Shared layout, routing structure

### Phase 2: Administration
- User management (CRUD, roles)
- Classes, streams, subjects
- School calendar
- Announcements

### Phase 3: Student & Finance
- Student registration (extend existing)
- Classes/forms integration
- Fees structure, payments
- Invoices, receipts

### Phase 4: Teacher
- Assigned classes view
- Attendance recording
- Marks entry (exercises, tests, exams)
- Performance reports

### Phase 5: Parent
- View child's results, attendance, fees
- Notifications
- Access control (fee-based)

### Phase 6: Examinations & Reports
- Exam schedules
- Report cards, merit lists
- Analytics with charts

### Phase 7: Timetable & Communication
- Class timetables
- Internal messaging
