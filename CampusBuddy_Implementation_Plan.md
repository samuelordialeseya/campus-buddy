# Campus Buddy — AI Implementation Plan
**Hand this file to your AI coding assistant. Follow phases in order. Do not skip ahead.**

---

## Context

Campus Buddy is a student-run web app for Filipino college blocks (e.g., CS1203).
Stack: React + Firebase (Auth, Firestore, Hosting).
No AI assistant feature. No chat. No grade tracking. No attendance.

The app already has: Auth, block creation/join, a dashboard, and a sidebar with placeholder nav items.

---

## Phase 0 — Clean the Sidebar First

> Do this before touching any new feature. The sidebar must only show what actually works.

### 0.1 Audit current sidebar
Remove or comment out any sidebar items that link to a non-functional page. Keep only:
- Dashboard (functional)
- Homework (functional)
- Tasks (functional)
- Announcements (functional)

Delete or hide these if they exist as dead placeholders:
- AI Assistant
- Planner
- Calendar
- Any other stub pages

### 0.2 Sidebar structure after cleanup
```
🏠 Dashboard
📋 Homework
✅ Tasks
📣 Announcements
⚙ Settings
```

### 0.3 Test checkpoint
- [ ] Every sidebar item navigates to a real page with no crashes
- [ ] No broken links or blank white pages
- [ ] Console has no uncaught errors from removed items

---

## Phase 1 — Block Roles & Permissions System

> This must be built before any other feature. Every new feature depends on knowing the user's role.

### 1.1 Firestore data structure

Add a `role` field to the block member document:

```
/blocks/{blockId}/members/{userId}
  - uid: string
  - displayName: string
  - email: string
  - role: "rep" | "officer" | "member"
  - joinedAt: timestamp
```

Role permissions:
| Action | Rep | Officer | Member |
|---|---|---|---|
| Post homework | ✅ | ✅ | ❌ |
| Post announcement | ✅ | ✅ | ❌ |
| Post submission reminder | ✅ | ✅ | ❌ |
| Add/edit subjects | ✅ | ❌ | ❌ |
| Upload files/resources | ✅ | ✅ | ❌ |
| Manage member roles | ✅ | ❌ | ❌ |
| View everything | ✅ | ✅ | ✅ |
| Add class tasks | ✅ | ✅ | ✅ |

### 1.2 Implementation steps

**Step 1** — When a user creates a block, set their role to `"rep"` automatically in Firestore.

**Step 2** — When a user joins a block via code, set their role to `"member"` automatically.

**Step 3** — Create a custom React hook `useRole()` that reads the current user's role from Firestore and returns it. Use this hook on every page that has role-restricted actions.

```js
// Example usage
const { role } = useRole();
const canPost = role === 'rep' || role === 'officer';
```

**Step 4** — Wrap all "post" buttons and forms with a role check. If the user is a member, the button should not render at all (not just disabled — fully hidden).

### 1.3 Test checkpoint
- [ ] Create a block → creator has role "rep" in Firestore
- [ ] Join a block → joiner has role "member" in Firestore
- [ ] Rep sees post buttons on Homework and Announcements pages
- [ ] Member does NOT see post buttons
- [ ] Changing a role in Firestore directly updates the UI without page refresh

---

## Phase 2 — Block Member Directory

> Simple page. Build this second because it uses the roles system from Phase 1.

### 2.1 Sidebar update
Add to sidebar after Announcements:
```
👥 Members
```
Route: `/members`

### 2.2 Firestore query
Fetch all documents from `/blocks/{blockId}/members/` ordered by role (rep first, officers second, members last).

### 2.3 Page layout

**Header:** "CS1203 Members — 38 students"

**Member card shows:**
- Avatar (initials)
- Display name
- Role badge (Rep = purple, Officer = blue, Member = gray)
- Email (optional, only show if user has made it visible)

**Rep-only section at top of page:**
- A "Manage Roles" button that opens an inline panel
- Rep can click any member and change their role to Officer or Member
- Changing role updates Firestore immediately

### 2.4 Test checkpoint
- [ ] All block members appear on the page
- [ ] Rep is listed first with correct badge
- [ ] Officers appear before regular members
- [ ] Rep can promote a member to Officer and it reflects immediately
- [ ] Rep can demote an Officer back to Member
- [ ] Members cannot see the Manage Roles button

---

## Phase 3 — Subjects Page

> The list of subjects the block is taking this semester.

### 3.1 Sidebar update
Add to sidebar:
```
📚 Subjects
```
Route: `/subjects`

### 3.2 Firestore data structure

```
/blocks/{blockId}/subjects/{subjectId}
  - code: string          // e.g. "CSIT211"
  - name: string          // e.g. "Data Structures and Algorithms"
  - professor: string     // e.g. "Prof. Santos"
  - units: number         // e.g. 3
  - schedule: string      // e.g. "MWF 10:00–11:00 AM"
  - room: string          // e.g. "Lab 3, 3rd Floor"
  - type: "lecture" | "lab"
  - createdAt: timestamp
```

### 3.3 Page layout

**Header:** "Subjects — 1st Semester SY 2025–2026" with an "Add Subject" button (Rep only).

**Subject card shows:**
- Subject code (large, visually distinct by type — lecture vs lab)
- Full subject name
- Professor name
- Schedule
- Room
- Units badge

**Add Subject form (Rep only):**
- Inline form that appears above the list when "Add Subject" is clicked
- Fields: Subject code, Subject name, Professor, Units, Schedule, Room, Type
- Submit saves to Firestore
- Cancel hides the form

**Edit/Delete (Rep only):**
- Small edit icon on each subject card
- Clicking opens the same form pre-filled
- Delete button with a confirmation prompt before removing

### 3.4 Test checkpoint
- [ ] Subjects list loads correctly from Firestore
- [ ] Rep can add a new subject and it appears immediately
- [ ] Rep can edit a subject
- [ ] Rep can delete a subject (with confirmation)
- [ ] Members see the subjects list but no Add/Edit/Delete buttons
- [ ] Page shows empty state ("No subjects added yet") when list is empty

---

## Phase 4 — Curriculum Page

> The full course roadmap for the block's program. Shows all years and semesters, not just the current one.

### 4.1 Sidebar update
Add to sidebar:
```
🗺 Curriculum
```
Route: `/curriculum`

### 4.2 Firestore data structure

```
/blocks/{blockId}/curriculum/{entryId}
  - yearLevel: number     // 1, 2, 3, 4
  - semester: number      // 1 or 2
  - subjectCode: string
  - subjectName: string
  - units: number
  - type: "core" | "elective" | "GE" | "professional"
  - createdAt: timestamp
```

### 4.3 Page layout

**Header:** "BS Computer Science Curriculum" with an "Add Subject" button (Rep only).

**Display:** Grouped by Year Level, then by Semester.

```
Year 1
  Semester 1        Semester 2
  [subject cards]   [subject cards]

Year 2
  Semester 1        Semester 2
  [subject cards]   [subject cards]
```

**Each subject entry shows:**
- Subject code
- Subject name
- Units
- Type badge (Core, Elective, GE, Professional)

**Highlight current semester:** The current year/semester group should be visually marked to indicate "you are here."

**Add entry (Rep only):**
- Form fields: Year level, Semester, Subject code, Subject name, Units, Type
- Saves to Firestore

### 4.4 Test checkpoint
- [ ] Curriculum entries display correctly grouped by year and semester
- [ ] Current semester is marked correctly
- [ ] Rep can add new curriculum entries
- [ ] Rep can delete entries
- [ ] Members see the curriculum but cannot edit it
- [ ] Empty state shows when no curriculum has been added yet

---

## Phase 5 — Files & Resources

> A per-subject file/link hub. Officers and Rep can upload or link study materials.

### 5.1 Sidebar update
Add to sidebar:
```
📁 Files
```
Route: `/files`

### 5.2 Firestore data structure

```
/blocks/{blockId}/files/{fileId}
  - title: string           // e.g. "Midterm Reviewer – CSIT211"
  - type: "link" | "file"
  - url: string             // Google Drive link or Firebase Storage URL
  - subjectCode: string     // links to a subject
  - uploadedBy: string      // displayName of poster
  - uploadedAt: timestamp
```

> Use Google Drive links only for now. Do NOT implement Firebase Storage file uploads yet — it adds complexity and cost risk. Links are enough for MVP.

### 5.3 Page layout

**Header:** "Files & Resources" with "Add Resource" button (Rep/Officer only).

**Filter bar:** Buttons to filter by subject code (All, CSIT211, MATH112, ENG101, etc.)

**Resource card shows:**
- Title
- Subject code badge
- Type icon (link icon)
- "Uploaded by [name]" + timestamp
- "Open" button that opens the URL in a new tab

**Add Resource form (Rep/Officer only):**
- Fields: Title, Subject (dropdown from subjects list), URL, Description (optional)
- Submit saves to Firestore

### 5.4 Test checkpoint
- [ ] Resources list loads and filters by subject correctly
- [ ] Rep and Officer see "Add Resource" button
- [ ] Member does NOT see "Add Resource" button
- [ ] "Open" button correctly opens the linked URL in a new tab
- [ ] Rep can delete a resource
- [ ] Empty state shows per subject filter when no files exist

---

## Phase 6 — Academic Calendar

> Key dates for the semester. Rep manages it. Everyone sees it.

### 6.1 Sidebar update
Add to sidebar:
```
📅 Calendar
```
Route: `/calendar`

### 6.2 Firestore data structure

```
/blocks/{blockId}/calendar/{eventId}
  - title: string           // e.g. "Midterm Exams"
  - date: timestamp
  - endDate: timestamp      // optional, for multi-day events
  - type: "exam" | "deadline" | "holiday" | "event" | "enrollment"
  - description: string     // optional
  - createdBy: string
  - createdAt: timestamp
```

### 6.3 Page layout

**Do NOT build a full calendar grid. That is too complex for now.**

Build a simple **list view** instead, sorted by date ascending.

**Header:** "Academic Calendar" with "Add Event" button (Rep/Officer only).

**Group events by month:**
```
October 2025
  Oct 14 — Midterm Exams — CSIT211  [exam badge]
  Oct 15 — Midterm Exams — MATH112  [exam badge]
  Oct 25 — No Classes (Foundation Day) [holiday badge]

November 2025
  Nov 3 — Finals Week Begins  [exam badge]
```

**Event type badges:** Each event type (Exam, Deadline, Holiday, Event, Enrollment) should have a distinct badge so they are easy to tell apart at a glance.

**Upcoming events widget:** Show the next 3 upcoming events on the Dashboard automatically (pull from calendar collection, filter by date >= today, limit 3).

### 6.4 Test checkpoint
- [ ] Events display correctly sorted by date
- [ ] Events are grouped by month
- [ ] Rep/Officer can add new events
- [ ] Events appear with correct type badges
- [ ] Members cannot add events
- [ ] Dashboard shows next 3 upcoming events from this collection

---

## Phase 7 — Submission Reminders

> Reminds the block where and when to submit Google Classroom assignments. Not a replacement — a pointer.

### 7.1 Implementation note
Do NOT build this as a separate page. Add it as a section inside the existing **Homework page.**

### 7.2 Firestore data structure

```
/blocks/{blockId}/reminders/{reminderId}
  - title: string           // e.g. "Submit Lab Ex. 3 on Google Classroom"
  - subjectCode: string
  - dueDate: timestamp
  - platform: string        // e.g. "Google Classroom"
  - link: string            // optional direct link to the GC assignment
  - postedBy: string
  - createdAt: timestamp
```

### 7.3 Homework page update

Add a second tab to the Homework page:

```
[Homework Board]  [Submission Reminders]
```

**Submission Reminders tab shows:**
- List of reminders sorted by due date
- Each reminder: subject badge, title, due date, platform tag, optional "Open" link button
- "Add Reminder" button (Rep/Officer only)

### 7.4 Test checkpoint
- [ ] Homework page now has two tabs that switch correctly
- [ ] Submission reminders display sorted by due date
- [ ] Rep/Officer can add a reminder
- [ ] "Open" button works when a link is provided
- [ ] Members cannot add reminders

---

## Phase 8 — Block Profile Page

> The identity card of the block. Visible to everyone in the block.

### 8.1 Where to put it
Add to the **Settings page** as the first section. Not a separate sidebar item.

### 8.2 Firestore data structure

This already exists on the block document. Add these fields if not present:

```
/blocks/{blockId}
  - blockCode: string       // e.g. "CS1203"
  - course: string          // e.g. "BS Computer Science"
  - yearLevel: number       // e.g. 2
  - semester: number        // 1 or 2
  - schoolYear: string      // e.g. "2025–2026"
  - adviser: string         // optional
  - memberCount: number     // keep this updated
  - createdAt: timestamp
```

### 8.3 Settings page update

**Top section — Block Profile (everyone sees this):**
- Block code (large)
- Course name
- Year level + Semester
- School year
- Adviser (if set)
- Member count
- Join code (visible only to Rep, with a copy button)

**Bottom section — Personal settings:**
- Display name
- Email
- Sign out button

### 8.4 Test checkpoint
- [ ] Block profile info displays correctly
- [ ] Rep sees the join code with a copy button
- [ ] Members do NOT see the join code
- [ ] Rep can edit block profile fields (course, year level, semester, adviser)
- [ ] Member count is accurate

---

## Final Sidebar Order

After all phases are complete, the sidebar should look like this:

```
[Block name]
[Member count · School year]
─────────────────────────────
🏠  Dashboard
📋  Homework
✅  Tasks
📣  Announcements
👥  Members
📚  Subjects
🗺   Curriculum
📁  Files
📅  Calendar
─────────────────────────────
⚙   Settings
─────────────────────────────
[Avatar] [Name] [Role]
```

---

## Overall Test Checklist (Run after all phases)

Run through this as a Rep account and a Member account side by side.

**As Rep:**
- [ ] Can create a block and see all pages
- [ ] Can post homework, announcements, reminders
- [ ] Can add and edit subjects and curriculum
- [ ] Can upload resource links
- [ ] Can add calendar events
- [ ] Can manage member roles
- [ ] Can see join code in Settings

**As Member:**
- [ ] Can join a block via code
- [ ] Can see all pages (Dashboard, Homework, Tasks, Announcements, Members, Subjects, Curriculum, Files, Calendar)
- [ ] Cannot see any post/add/edit/delete buttons on restricted pages
- [ ] Can add and check off personal tasks
- [ ] Can add and check off class tasks
- [ ] Cannot see join code in Settings

**General:**
- [ ] App does not crash on any page
- [ ] All Firestore reads and writes work correctly
- [ ] Sidebar shows correct active state per page
- [ ] Empty states show on all pages when there is no data
- [ ] App works on mobile screen width

---

## Rules for the AI Building This

1. Build one phase at a time. Do not combine phases.
2. Always add the sidebar item first, then build the page.
3. Match the existing visual style already in the project exactly. Do not introduce new styles.
4. All Firestore writes must include a `createdAt: serverTimestamp()` field.
5. All lists must have an empty state. Never show a blank area with no context.
6. Never show post/add/edit/delete UI to a Member role. Check role before rendering, not after.
7. After each phase, stop and wait for the developer to test before continuing.
8. Do not refactor existing working code unless explicitly asked.
9. Do not install new npm packages without asking first.
10. Console errors are not acceptable. Fix them before marking a phase done.
