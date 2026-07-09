# Campus Buddy
## Product Requirements Document
**Version 2.0 — Updated Scope**

| | |
|---|---|
| **Status** | Work In Progress |
| **Target** | Filipino College Students (Block-based) |
| **Stack** | React + Firebase (Auth, Firestore, Hosting) |
| **Budget** | ₱0 (free tiers only) |

---

## 1. The Problem

Filipino college students in block-based programs (e.g., CS1203) struggle with fragmented academic coordination. A typical block manages itself across:

- Multiple group chats on Messenger or Viber
- Google Classroom — used only for submission, not organization
- Individual notes and personal reminders
- Verbal announcements that get lost

The result: missed deadlines, scattered files, no shared accountability, and zero block identity. There is no single student-owned hub for a block to organize itself.

> **Key insight:** Google Classroom is a submission box. Campus Buddy is the front door — everything your block needs before they even get to Classroom.

---

## 2. The Solution

Campus Buddy is a student-run web app organized around college blocks. When a student joins their block (e.g., CS1203), they enter a shared hub where the entire block coordinates homework, tasks, announcements, subjects, files, and academic schedules — without any professor involvement.

> **Core concept in one sentence:** "A student-owned digital homeroom for your college block — organized by you, for you."

### What It Is NOT
- NOT a replacement for Google Classroom
- NOT a chat app or GC replacement
- NOT an AI-powered tool
- NOT trying to compete worldwide — starts with one school

---

## 3. Target Users

### 3.1 Primary User — The Block Member

Any student enrolled in a defined college block. They join Campus Buddy to see what the block is doing, check homework, manage tasks, view subjects, and access shared files.

| Attribute | Detail |
|---|---|
| Age | 17–22 years old |
| Block Size | ~40 students per block |
| Pain Point | Missed deadlines, scattered info across GCs, no shared files or block identity |
| Device | Mobile-first (phone), occasional laptop use |

### 3.2 Key User — The Block Representative

The block rep is the admin of the hub. They create the block, invite members, manage roles, and keep the hub active. They are the most critical user — losing the rep means losing the block.

> **Build for the rep first. If the rep loves it, the whole block uses it.**

---

## 4. Feature Scope

| Feature | Status | Priority | Notes |
|---|---|---|---|
| Block Creation & Join (via code) | ✅ Built | P0 | Block rep creates block, shares join code |
| User Auth (Email / Google) | ✅ Built | P0 | Firebase Auth |
| Sidebar Navigation | ✅ Built | P0 | See Section 5 for full sidebar |
| Dashboard with greeting + stats | ✅ Built | P0 | Time-aware greeting, stat cards |
| Block Homework Board | ✅ Built | P0 | Rep/Officer posts, members view |
| Personal Task List | ✅ Built | P1 | Private per student |
| Class Task List (shared) | ✅ Built | P1 | Any member can add/complete |
| Announcements Feed | ✅ Built | P1 | Rep/Officer posts, members read |
| Block Roles (Rep / Officer / Member) | 🔨 Build next | P0 | Permission system for all post actions |
| Block Member Directory | 🔨 Build next | P1 | View all block members and their roles |
| Subjects Page | 🔨 Build next | P1 | Subjects this semester with schedule and prof |
| Curriculum Page | 🔨 Build next | P2 | Full course roadmap by year and semester |
| Files & Resources | 🔨 Build next | P1 | Rep/Officer posts Drive links per subject |
| Academic Calendar | 🔨 Build next | P1 | Key dates: exams, deadlines, holidays |
| Submission Reminders | 🔨 Build next | P1 | Reminds block where to submit on GClassroom |
| Block Profile (in Settings) | 🔨 Build next | P2 | Block identity card: course, year, SY |
| AI Assistant | ❌ REMOVED | — | Cut. Not part of this product. |
| Study Session Timer | ❌ REMOVED | — | Cut. Post-MVP if ever. |
| Chat / Messaging | ❌ NEVER | — | Will never compete with Messenger. |
| Grade Tracking | ❌ NEVER | — | Privacy issues, nobody will maintain it. |
| Attendance | ❌ NEVER | — | Professor's job, not ours. |

---

## 5. Navigation & Sidebar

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

## 6. User Roles & Permissions

| Action | Rep | Officer | Member |
|---|---|---|---|
| Create block | ✅ | ❌ | ❌ |
| Manage member roles | ✅ | ❌ | ❌ |
| Post homework | ✅ | ✅ | ❌ |
| Post announcement | ✅ | ✅ | ❌ |
| Post submission reminder | ✅ | ✅ | ❌ |
| Add/edit subjects | ✅ | ❌ | ❌ |
| Add/edit curriculum | ✅ | ❌ | ❌ |
| Upload resource links | ✅ | ✅ | ❌ |
| Add calendar events | ✅ | ✅ | ❌ |
| Add class tasks | ✅ | ✅ | ✅ |
| Add personal tasks | ✅ | ✅ | ✅ |
| View everything | ✅ | ✅ | ✅ |

---

## 7. Technical Constraints

| Service | Free Limit | Risk | Action |
|---|---|---|---|
| Firestore | 50K reads / 20K writes per day | ✅ LOW | Monitor weekly in Firebase console |
| Firebase Hosting | 10GB storage, 10GB/month transfer | ✅ LOW | No action needed |
| Firebase Auth | 50,000 MAUs | ✅ NO RISK | Email + Google only. No phone auth. |

No paid services. No third-party APIs. No Firebase Storage (use Google Drive links for files).

---

## 8. Business Model

### 8.1 Pricing

Campus Buddy uses an **ambagan (pooled contribution) model**. The block rep collects from classmates and pays a flat fee per block per semester.

- ₱50–₱75 per student × ~40 students = ₱2,000–₱3,000 per block per semester
- Rep collects via GCash or cash — no payment gateway needed
- Manual activation by developer after payment confirmation

> ⚠ Do NOT charge yet. Run 1 pilot block for free first. Prove the value, then charge.

### 8.2 Revenue Projections

| Scenario | Blocks | Rate | Revenue/Sem |
|---|---|---|---|
| Conservative | 3 blocks | ₱50 × 40 students | ₱6,000 |
| Target | 10 blocks | ₱75 × 40 students | ₱30,000 |
| Optimistic | 25 blocks | ₱75 × 40 students | ₱75,000 |

---

## 9. Success Metrics

| Metric | Target | Why It Matters |
|---|---|---|
| Members who log in at least once a week | 70% of block | Proves habit, not curiosity |
| HW items posted per week by rep | At least 3 | Rep is actively maintaining the hub |
| Block still active after 4 weeks | Yes | Most apps die in week 2 |
| Would rep pay for next semester? | Yes | The only real signal the product works |

---

*Campus Buddy PRD v2.0 — The front door to your block's academic life.*
