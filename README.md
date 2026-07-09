# Campus Buddy 🎓

Campus Buddy is a modern, student-run web application designed specifically for Filipino college blocks (e.g., CS-1203). It serves as a centralized hub for block sections to track homework, manage tasks, post announcements, and view their curriculum roadmap.

Built with an Apple-inspired **liquid glassmorphism** aesthetic, the app is fast, fully responsive, and highly visual.

---

## 🚀 Features

- **Block Management:** Create a new block or join an existing one using a unique 6-character code.
- **Role-Based Access Control:** Built-in permissions for **Block Reps**, **Officers**, and **Members**. Only authorized students can post homework or manage the curriculum.
- **Dashboard:** A dynamic homepage showing a quick overview of due tasks, subjects, and study progress.
- **Homework & Tasks:** Track upcoming deadlines. Members can view tasks, while Reps and Officers can post new assignments.
- **Block Directory:** View all members of your block section. Reps can promote or demote officers.
- **Subjects & Curriculum:** A dedicated section to track the block's current subjects (with schedules and professors) and the complete degree curriculum roadmap across all years.
- **Iridescence Mode:** An optional interactive, shader-driven liquid light background for a premium visual experience.

---

## 🛠 Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Routing:** React Router v6
- **Styling:** Vanilla CSS with custom glassmorphism design tokens (`glass-theme.css`)
- **Backend & Auth:** Firebase (Firestore Database, Firebase Authentication)
- **Icons:** React Icons (Material Design)

---

## 🎨 Design Philosophy

The UI uses an **Apple-inspired Glassmorphism & Liquid Glass** approach:
- Frosted glass panels over a vibrant, animated pastel background.
- Heavy use of `backdrop-filter: blur(...)` to create a sense of depth without solid shadows.
- No dark mode — the application embraces the light spectrum with deep indigo accents and soft shadows.

Check out the `UI_DESCRIPTIONS.md` file for full design token details.

---

## 📦 Local Development

### Prerequisites
- Node.js (v18+)
- Firebase CLI (`npm install -g firebase-tools`)

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/samuelordialeseya/campus-buddy.git
   cd campus-buddy
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Variables:**
   Create a `.env` file in the root directory and add your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY="your-api-key"
   VITE_FIREBASE_AUTH_DOMAIN="your-auth-domain"
   VITE_FIREBASE_PROJECT_ID="your-project-id"
   VITE_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
   VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
   VITE_FIREBASE_APP_ID="your-app-id"
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

### Firebase Deployment
To deploy the security rules:
```bash
npx firebase deploy --only firestore:rules
```

To build and deploy the app to Firebase Hosting:
```bash
npm run build
npx firebase deploy --only hosting
```

---

## 📝 License
This project is proprietary and built for Campus Buddy.
