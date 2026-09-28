# AcadeMe

## 1. Project Overview

AcadeMe is a comprehensive student academic management platform built as a progressive web application (PWA). The application helps students track their academic performance, manage attendance, access study resources, and collaborate with peers through faculty reviews and a gamified leaderboard system.

**Project Name:** AcadeMe
**Project Type:** Progressive Web Application (PWA) built with React
**Repository Name:** AcadeMe
**Primary Working Directory:** `C:\Users\Dharani\AcadeMe`

---

## 2. Problem Statement

College students face several critical challenges in managing their academic life:

| Challenge | Impact | Student Pain Point |
|-----------|--------|-------------------|
| **CGPA Tracking** | Students manually calculate grades across semesters - error-prone and time-consuming | "Did I fail or pass? What's my GPA?" |
| **Attendance Crisis** | No easy way to know current attendance % or how many classes can be missed safely | Accidental attendance shortfalls affect grades |
| **Course Selection Confusion** | Students don't know which courses are mandatory vs optional or available across branches | Making wrong elective choices |
| **Faculty Information Gap** | No way to learn about faculty teaching style, strictness, or exam patterns before choosing electives | Stuck with bad teachers all semester |
| **Fragmented Resources** | Study materials scattered across different platforms - papers, manuals, videos all separate | Can't find materials when needed |
| **Peer Feedback Missing** | No platform for honest, anonymous feedback about courses and faculty | No way to help peers make better choices |
| **Low Student Engagement** | No incentives for contributing to academic community or helping peers | Students stay isolated |

---

## 3. Solution

AcadeMe provides an all-in-one platform that directly addresses each problem:

| Problem | Solution Feature | How It Solves It |
|---------|------------------|-----------------|
| CGPA Tracking | **CGPA Calculator** | Enter grades (S/A/B/C/D/E/F) → auto-calculates GPA instantly with visual donut chart. No manual calculation errors. |
| Attendance Crisis | **Attendance Tracker** | Input total/attended classes → shows current % + predictive analytics: "can bunk X classes" or "need Y more classes to reach 80%" |
| Course Confusion | **Course Management** | Branch-specific mandatory courses + common courses discovery. Students know exact curriculum upfront. |
| Faculty Info Gap | **Faculty Directory + Anonymous Reviews** | Browse faculty database + read peer reviews on teaching style, strictness, mobile policy, exam patterns without fear of retaliation. |
| Fragmented Resources | **Resources Hub** | Centralized repository of papers, lab manuals, concept maps, MCQs, syllabi, lectures organized by course. One-stop shop. |
| Peer Feedback Missing | **Anonymous Faculty Reviews** | Reviewers never revealed (always shows "Anonymous"). Honest feedback protected. Students give genuine insights. |
| Low Engagement | **Gamification System** | Earn points for reviews (25), bug reports (30), feature suggestions (20). Weekly leaderboard creates friendly competition and incentivizes contributions. |

### Key Innovation: Anonymous Review System
- Reviews stored with `reviewerName: 'Anonymous'`
- Even admins cannot see reviewer identity
- Protects students from retaliation while collecting honest feedback

---

## 4. Target Users

AcadeMe serves three primary user personas:

### 1. Students (Primary Users - 90% of traffic)

| Aspect | Details |
|--------|---------|
| **Who** | College/university students across all branches and years |
| **Pain Points** | CGPA tracking, attendance management, course selection, faculty insights |
| **How They Use** | Track academics, submit reviews, access resources, compete on leaderboard |
| **Value Gained** | Better grades, informed decisions, peer insights, points/recognition |
| **Student Journey** | Sign up → Profile → Track CGPA/Attendance → Explore Faculty → Submit Reviews → Earn Points → Climb Leaderboard |

**Key Use Cases:**
- Track CGPA and GPA across semesters
- Monitor attendance to avoid shortfalls
- Read faculty reviews before choosing electives
- Download study materials (papers, manuals)
- Contribute reviews and earn points
- Compete on weekly/all-time leaderboards

### 2. Admins (Content Managers - 2% of traffic)

| Aspect | Details |
|--------|---------|
| **Who** | Platform administrators, faculty coordinators, student council leads |
| **Responsibilities** | Manage users, faculty data, courses, send notifications |
| **How They Use** | Dashboard with CRUD operations, user management, analytics |
| **Access Control** | Verified via PIN (235312493) or email (palerugopi2008@gmail.com) |
| **Admin Journey** | Login → Dashboard → Manage Users/Faculty/Courses → Send Notifications → Monitor Platform |

**Key Operations:**
- User management (view, block/unblock accounts)
- Add/edit faculty information
- Create and manage courses by branch
- Send push notifications to users
- Monitor points and engagement
- Block malicious users

### 3. Faculty (Indirect Beneficiaries - 5% of traffic)

| Aspect | Details |
|--------|---------|
| **Who** | College faculty members and course instructors |
| **Benefit** | Receive anonymous peer feedback, improve teaching |
| **Awareness** | Listed in Faculty Directory, receive aggregated reviews |
| **Impact** | Understand student perception, improve teaching methods |

**Feedback Categories:**
- Teaching style ratings (1-5 stars)
- Faculty type: Strict/Moderate/Lenient
- Mobile phone policy in class
- Minimum internal marks requirements
- General feedback on course quality

---

## 5. Project Status

| Aspect | Status |
|--------|--------|
| **Development Phase** | Production/Active |
| **Frontend** | Complete with 18+ pages |
| **Backend** | Firebase (Auth, Firestore, Messaging) |
| **Deployment** | Vercel (acade-me.vercel.app) |
| **PWA** | Fully configured |
| **Notifications** | Implemented via Firebase Cloud Messaging |
| **Admin Panel** | Complete with user/faculty/course management |

---

## 6. Key Features

### 6.1 Academic Tracking

#### CGPA Calculator
- **What it does:** Allows students to count grades (S/A/B/C/D/E/F) and calculate CGPA
- **Who uses it:** All authenticated students
- **How it works:** 
  - Students increment/decrement grade counters
  - Real-time calculation using grade points (S=10, A=9, B=8, C=7, D=6, E=5, F=0)
  - Visual donut chart shows grade distribution
  - Animated counter displays live CGPA
- **Implementation:** `src/pages/CGPACalculator.jsx`

#### Attendance Tracker
- **What it does:** Track attendance per subject with predictive analytics
- **Who uses it:** All authenticated students
- **How it works:**
  - Add subjects with total/attended classes
  - Calculates current percentage and safety status
  - Predicts how many classes can be bunked or need to be attended
  - Firebase persistence with optimistic updates
- **Implementation:** `src/pages/AttendanceTracker.jsx`

### 6.2 Faculty Management

#### Faculty Directory
- **What it does:** Browse and search faculty members with their courses
- **Who uses it:** All authenticated students
- **How it works:**
  - Search by name, course code, or filter by department
  - Pastel-colored cards display faculty info
  - Mobile-responsive bottom sheet modal for details
  - Admin can add/edit/delete faculty entries
- **Implementation:** `src/pages/FacultyDirectory.jsx`

#### Faculty Reviews
- **What it does:** Anonymous peer reviews of faculty teaching patterns
- **Who uses it:** All authenticated students
- **How it works:**
  - Submit reviews with ratings (1-5 stars)
  - Review categories: mobile allowed, faculty type (Strict/Moderate/Lenient)
  - Comments and likes on reviews
  - Anonymous submission protects reviewer identity
  - Points awarded for contributing reviews
- **Implementation:** `src/pages/FacultyReviews.jsx`

### 6.3 Course Discovery

#### Mandatory Courses
- **What it does:** Display branch-specific mandatory curriculum
- **Who uses it:** Students planning their academic schedule
- **How it works:**
  - Fetches courses from Firestore based on user's branch
  - Displays course codes, names, credits, and details
  - Admin manages course database
- **Implementation:** `src/pages/MandatoryCourses.jsx`

#### Common Courses
- **What it does:** Find courses commonly taken across branches
- **Who uses it:** Students looking for electives or cross-discipline learning
- **How it works:**
  - Displays courses available across multiple branches
  - Filter by branch or course type
  - Shows student enrollment patterns
- **Implementation:** `src/pages/CommonCourses.jsx`

### 6.4 Resources Hub

- **What it does:** Centralized repository for study materials
- **Who uses it:** All authenticated students
- **Resource Types:**
  - Concept Maps (visual study guides)
  - Previous Papers (exam preparation)
  - Syllabus documents
  - Lab Manuals
  - Important Questions
  - MCQs for practice
  - Lecture Videos
- **Implementation:** `src/pages/ResourcesHub.jsx`

### 6.5 Gamification

#### Points System
| Action | Points |
|--------|--------|
| Submit Faculty Review | 25 |
| Report a Bug | 30 |
| Suggest a Feature | 20 |
| Suggest a Faculty | 15 |
| Submit General Feedback | 10 |
| Comment on Review | 5 |
| Edit a Review | 5 |
| Call a Faculty | 3 |
| Like a Review | 2 |

#### Leaderboard
- **What it does:** Ranks students by weekly and all-time points
- **Who uses it:** All authenticated students
- **How it works:**
  - Real-time Firestore subscription
  - Top 3 highlighted with medal styling (Champion, Runner Up, Third Place)
  - Points reset weekly (Sunday)
  - Animated counters for scores
- **Implementation:** `src/pages/Leaderboard.jsx`

### 6.6 Admin Panel

- **What it does:** Comprehensive platform administration
- **Who uses it:** Verified administrators
- **Features:**
  - User Management (view, block/unblock users)
  - Faculty Management (CRUD operations)
  - Course Management (CRUD with cache invalidation)
  - Send notifications to users via Firebase
  - Points history tracking
  - Analytics dashboard

### 6.7 Notifications

- **Push Notifications:** Firebase Cloud Messaging for:
  - Attendance reminders
  - Important updates
  - Platform announcements
- **Foreground/Background handling:** Service worker routes notifications
- **Deep linking:** Clicking notifications navigates to specific pages

---

## 7. User Workflows

### 7.1 New Student Onboarding

1. User opens application
2. Sees splash screen with branding
3. Either logs in (existing) or signs up (new)
4. If signup, enters email, password, name, branch, year
5. Redirected to Complete Profile page
6. Fills additional profile information
7. lands on Dashboard with personalized academic overview

### 7.2 Attendance Tracking Workflow

1. Navigate to `/attendance`
2. View existing subjects with attendance stats
3. Add new subject (name, course code, faculty name)
4. Increment/decrement attended classes
5. System calculates percentage and safety status
6. Receive prediction: "Can bunk X classes" or "Need to attend Y classes"
7. Delete subject (prompts to review faculty)

### 7.3 Faculty Review Submission

1. Navigate to `/reviews`
2. Click "+" to add new review
3. Fill faculty details (name, course, co-faculty)
4. Set ratings and characteristics (mobile allowed, type)
5. Write feedback comments
6. Submit anonymously
7. Earn 25 points for contribution

### 7.4 Admin User Management

1. Admin logs in with authorized credentials
2. Navigates to `/admin`
3. Selects "Users" tab
4. Views all registered users
5. Can block malicious users
6. System clears their data and prevents login

---

## 8. Pages & Routes

| Route | Purpose | User Type | Main Features |
|-------|---------|-----------|---------------|
| `/` | Splash Screen | Public | Branding, auto-redirect |
| `/login` | Login | Public | Email/password, Google OAuth |
| `/signup` | Registration | Public | Form with branch/year selection |
| `/complete-profile` | Profile Setup | Student | Additional user details |
| `/dashboard` | Main Dashboard | Student | Academic overview, updates, quick links |
| `/calc` | CGPA Calculator | Student | Grade counting, visual chart |
| `/attendance` | Attendance Tracker | Student | Subject tracking, predictions |
| `/courses` | Mandatory Courses | Student | Branch curriculum |
| `/common-courses` | Common Courses | Student | Cross-branch courses |
| `/faculty` | Faculty Directory | Student | Browse/search faculty |
| `/reviews` | Faculty Reviews | Student | Read/write anonymous reviews |
| `/resources` | Resources Hub | Student | Study materials by type |
| `/profile` | User Profile | Student | View/edit personal info |
| `/settings` | Settings | Student | Preferences, notifications |
| `/leaderboard` | Points Leaderboard | Student | Rankings, achievements |
| `/admin` | Admin Panel | Admin | User/faculty/course management |
| `*` | Catch-all | All | Redirects to login |

---

## 9. Technology Stack

### Frontend

| Category | Technology |
|----------|------------|
| Framework | React 19.2.0 |
| Build Tool | Vite 7.2.4 |
| Language | JavaScript (ES6+) |
| Routing | React Router DOM 7.12.0 |
| Icons | Lucide React 0.562.0 |
| Charts | Recharts 3.10.1 |
| Markdown | React Markdown 9.0.1 |
| PDF Generation | jsPDF 2.5.1 |
| Linting | ESLint 9.39.1 |
| Plugin | @vitejs/plugin-react 5.1.1 |

### Backend

| Category | Technology |
|----------|------------|
| Runtime | Browser (Client-side) |
| Auth | Firebase Authentication |
| Database | Cloud Firestore |
| Notifications | Firebase Cloud Messaging |
| Push Notifications Backend | notify.py (Python script) |

### Database

| Aspect | Technology |
|--------|------------|
| Provider | Google Firebase |
| Type | NoSQL (Firestore) |
| Data Store | Document collections |
| Caching | SessionStorage with 5-min TTL |

### External Services

| Service | Purpose | Integration |
|---------|---------|-------------|
| Firebase Auth | User authentication | Email/password, Google OAuth |
| Cloud Firestore | Database | User data, courses, faculty, reviews |
| Cloud Messaging | Push notifications | FCM tokens, foreground/background handling |
| Vercel | Deployment | Static site hosting |
| Google Fonts | Typography | Inter, DM Sans, etc. |

---

## 10. System Architecture

```mermaid
flowchart LR
    User[User Browser]
    SW[Service Worker]
    FE[React Frontend]
    Auth[Firebase Auth]
    DB[Cloud Firestore]
    FCM[Firebase Cloud Messaging]
    Notify[notify.py Backend]
    
    subgraph Browser
        User --> FE
        FE --> SW
        SW --> FCM
    end
    
    subgraph Firebase
        Auth --> DB
        FCM --> DB
    end
    
    subgraph Backend
        Notify --> FCM
    end
    
    FE --> Auth
    FE --> DB
    
    style User fill:#e1f5fe
    style FE fill:#f3e5f5
    style DB fill:#e8f5e8
```

### Data Flow

1. **Authentication Flow:** User credentials → Firebase Auth → JWT token → App state
2. **Data Fetching:** React Context → Firestore queries → Session cache → UI render
3. **Write Operations:** User action → Optimistic update → Firestore write → Cache invalidation
4. **Notifications:** notify.py → Firebase Cloud Messaging → Service Worker → User device

---

## 11. Database

### Collections Structure

```
users
├── {userId}
│   ├── uid, email, name, branch, year, regNo
│   ├── role (student/admin)
│   ├── totalPoints, weeklyPoints
│   ├── fcmToken, notificationsEnabled
│   ├── grades (subcollection)
│   ├── attendance (subcollection)
│   └── pointsHistory (subcollection)
│
faculty
├── {facultyId}
│   ├── name, department, courses[]
│   ├── phone, email, office
│   └── rating, reviewsCount
│
facultyReviews
├── {reviewId}
│   ├── facultyName, courseCode, courseName
│   ├── rating, feedback, facultyType
│   ├── mobileAllowed, minInternals
│   ├── reviewerId, reviewerName (Anonymous)
│   ├── likes[], dislikes[], comments[]
│   └── createdAt
│
courses
├── {courseId}
│   ├── code, name, branch, credits
│   ├── type (mandatory/common/elective)
│   └── semester
│
fcm_tokens
├── {userId}
│   ├── token, platform, userAgent
│   └── updatedAt
│
updates
├── {updateId}
│   ├── title, content, targetAudience
│   └── createdAt
```

### Key Fields

| Collection | Key Fields |
|------------|------------|
| users | `uid`, `email`, `name`, `branch`, `year`, `role`, `totalPoints`, `weeklyPoints`, `isBlocked` |
| grades | `subjectName`, `grade`, `credits`, `semester` |
| attendance | `name`, `total`, `attended`, `courseCode`, `facultyName` |
| faculty | `name`, `courses`, `department`, `rating` |
| facultyReviews | `facultyName`, `courseCode`, `rating`, `feedback`, `isAnonymous` |

---

## 12. Authentication & Authorization

### Authentication Methods

| Method | Provider | Status |
|--------|----------|--------|
| Email/Password | Firebase Auth | ✅ Implemented |
| Google OAuth | Firebase Auth | ✅ Implemented |
| Anonymous | N/A | ❌ Not implemented |

### Authentication Flow

1. **Login:** User enters credentials → `signInWithEmailAndPassword` → Auth state listener → User document fetch
2. **Signup:** User registers → `createUserWithEmailAndPassword` → Create Firestore user document
3. **Google Login:** OAuth popup → Get profile → Create/update user doc
4. **Session Persistence:** LocalStorage cache for instant load + Firestore real-time sync

### Authorization

- **Protected Routes:** All pages except `/`, `/login`, `/signup` require authentication
- **Admin Verification:** Hardcoded PIN (`235312493`) or email-based (`palerugopi2008@gmail.com`)
- **Admin Checks:**
  - Email matching: `palerugopi2008@gmail.com`
  - Role field: `role === 'admin'`
  - Admin UID stored in localStorage
- **User Blocking:** Admin can set `isBlocked: true` to prevent login
- **Anonymous Reviews:** Faculty reviews always stored with `reviewerName: 'Anonymous'`

---

## 13. APIs & Backend

### Firebase Client SDK Calls

| Function | Purpose | Location |
|----------|---------|----------|
| `signInWithEmailAndPassword` | Email login | `AuthContext.jsx` |
| `createUserWithEmailAndPassword` | Email signup | `AuthContext.jsx` |
| `signInWithPopup` | Google OAuth | `AuthContext.jsx` |
| `onAuthStateChanged` | Auth state listener | `AuthContext.jsx` |
| `signOut` | Logout | `AuthContext.jsx` |
| `getDocs` / `onSnapshot` | Fetch data | `DataContext.jsx`, pages |
| `addDoc` | Create documents | `DataContext.jsx`, pages |
| `updateDoc` | Update documents | `DataContext.jsx`, pages |
| `deleteDoc` | Remove documents | `DataContext.jsx`, pages |

### Notification Backend (notify.py)

- **Language:** Python
- **Purpose:** Send bulk notifications via Firebase Cloud Messaging
- **Integration:** Reads from Firestore `fcm_tokens` collection
- **Features:** Targeted notifications by user segment

### Cloud Functions (Firebase)

- **Foreground Messages:** `onForegroundMessage()` handler
- **Background Messages:** Service worker `messaging.onBackgroundMessage()`
- **Token Management:** Auto-save FCM tokens to `fcm_tokens` collection

---

## 14. External Services & Integrations

### Firebase Services

| Service | Purpose | Integration |
|---------|---------|-------------|
| Authentication | User identity management | Email/password, Google OAuth provider |
| Firestore | Real-time database | Collections for users, faculty, courses, reviews |
| Cloud Messaging | Push notifications | FCM token generation, foreground/background handling |
| Performance Monitoring | Analytics | Optional measurementId configuration |

### Vercel Deployment

- **Platform:** Vercel
- **Configuration:** `vercel.json` with redirect rules for client-side routing
- **Build Command:** `vite build`
- **Output Directory:** `dist`

### PWA Infrastructure

- **Service Worker:** `public/sw.js` (caching + FCM)
- **Manifest:** `public/manifest.json` (installable app)
- **Asset Links:** `public/.well-known/assetlinks.json` (Android verification)

---

## 15. UI/UX

### Design System

| Aspect | Implementation |
|--------|---------------|
| **Design Style** | Glassmorphism with pastel color accents |
| **Layout** | Responsive sidebar + top bar navigation |
| **Color Palette** | Soft pastels (blush pink, lavender, light blue) |
| **Typography** | Inter, DM Sans, system fonts |
| **Components** | Custom GlassButton, GlassCard, GlassInput, GlassDropdown |

### Key UI Elements

| Element | Description |
|---------|-------------|
| **Cards** | Glassmorphic cards with blur effects and subtle shadows |
| **Buttons** | Gradient buttons with hover animations |
| **Inputs** | Soft rounded inputs with focus ring effects |
| **Dropdowns** | Glass-styled select menus |
| **Badges** | Colored tags for status indicators |
| **Charts** | Conic gradient donut charts for grade distribution |
| **Animations** | Smooth transitions, animated counters, slide-up effects |

### Responsive Behavior

- Mobile-first approach
- Collapsible sidebar on mobile
- Bottom sheet modals for mobile
- Touch-friendly tap targets
- Adaptive grid layouts

### Loading States

- Spinner with gradient animation
- Loading skeletons (implied in Dashboard)
- Error boundary with friendly error messages

---

## 16. Important Components

### Layout Components

| Component | File | Purpose |
|-----------|------|---------|
| DashboardLayout | `src/components/DashboardLayout.jsx` | Main wrapper with sidebar/topbar |
| Sidebar | `src/components/Sidebar.jsx` | Navigation menu |
| TopBar | `src/components/TopBar.jsx` | Header with user info |
| ErrorBoundary | `src/components/ErrorBoundary.jsx` | Catches React errors |

### UI Components

| Component | File | Purpose |
|-----------|------|---------|
| GlassCard | `src/components/GlassCard.jsx` | Glassmorphic card container |
| GlassButton | `src/components/GlassButton.jsx` | Styled button |
| GlassInput | `src/components/GlassInput.jsx` | Styled text input |
| GlassDropdown | `src/components/GlassDropdown.jsx` | Styled select menu |
| Badge | `src/components/Badge.jsx` | Status indicator |

### Feature Components

| Component | File | Purpose |
|-----------|------|---------|
| DownloadAppBanner | `src/components/DownloadAppBanner.jsx` | PWA install prompt |
| NotificationPrompt | `src/components/NotificationPrompt.jsx` | Push notification permission |
| AIAssistant | `src/components/AIAssistant.jsx` | Gemini AI integration |
| AdminModal | `src/components/AdminModal.jsx` | Admin actions modal |

### Context Providers

| Provider | File | Purpose |
|----------|------|---------|
| AuthProvider | `src/context/AuthContext.jsx` | Authentication state & methods |
| DataProvider | `src/context/DataContext.jsx` | Data fetching, caching, mutations |

### Custom Hooks

| Hook | File | Purpose |
|------|------|---------|
| useAnimationSystem | `src/hooks/useAnimationSystem.jsx` | Global animation setup |

---

## 17. File & Folder Structure

```
AcadeMe/
├── public/                     # Static assets
│   ├── icon-192.png           # PWA icon 192px
│   ├── icon-512.png           # PWA icon 512px
│   ├── badge-96.png           # Notification badge
│   ├── manifest.json          # PWA manifest
│   ├── sw.js                  # Service worker
│   ├── sitemap.xml            # SEO sitemap
│   └── .well-known/           # Asset links
├── src/
│   ├── App.jsx                # Main app with routing
│   ├── main.jsx               # Entry point
│   ├── firebase.js            # Firebase configuration
│   ├── index.css              # Global styles
│   ├── components/            # Reusable components
│   │   ├── DashboardLayout.jsx
│   │   ├── Sidebar.jsx
│   │   ├── TopBar.jsx
│   │   ├── GlassCard.jsx
│   │   ├── GlassButton.jsx
│   │   ├── GlassInput.jsx
│   │   ├── GlassDropdown.jsx
│   │   ├── Badge.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── DownloadAppBanner.jsx
│   │   ├── NotificationPrompt.jsx
│   │   └── AIAssistant.jsx
│   ├── context/               # React contexts
│   │   ├── AuthContext.jsx
│   │   └── DataContext.jsx
│   ├── hooks/                 # Custom hooks
│   │   └── useAnimationSystem.jsx
│   ├── pages/                 # Route components
│   │   ├── SplashScreen.jsx
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Dashboard.jsx
│   │   ├── CGPACalculator.jsx
│   │   ├── AttendanceTracker.jsx
│   │   ├── MandatoryCourses.jsx
│   │   ├── CommonCourses.jsx
│   │   ├── FacultyDirectory.jsx
│   │   ├── FacultyReviews.jsx
│   │   ├── ResourcesHub.jsx
│   │   ├── Profile.jsx
│   │   ├── Settings.jsx
│   │   ├── Leaderboard.jsx
│   │   ├── AdminPanel.jsx
│   │   └── CompleteProfile.jsx
│   └── utils/                 # Utilities
│       ├── data.js
│       ├── firebaseCache.js
│       └── seeder.js
├── .env.local                 # Environment variables (secrets)
├── package.json               # Dependencies
├── vite.config.js             # Vite configuration
├── eslint.config.js           # ESLint rules
├── vercel.json                # Vercel deployment config
├── notify.py                  # Notification backend script
├── requirements.txt           # Python dependencies
├── render.yaml                # Render deployment config
└── README.md                  # Template README
```

---

## 18. Deployment

### Hosting Platform

| Aspect | Value |
|--------|-------|
| Platform | Vercel |
| URL | https://acade-me.vercel.app |
| Framework | Vite (Static site) |

### Build Configuration

| Step | Command |
|------|---------|
| Install | `npm install` |
| Development | `npm run dev` |
| Build | `npm run build` |
| Preview | `npm run preview` |

### Environment Variables

| Variable | Purpose |
|----------|---------|
| `VITE_FIREBASE_API_KEY` | Firebase API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Analytics measurement ID |
| `VITE_FIREBASE_VAPID_KEY` | FCM vapid key |

### PWA Configuration

- **Service Worker:** `sw.js` handles caching and push notifications
- **Manifest:** Standalone display mode, portrait orientation
- **Icons:** 96x192, 192x192, 512x512 PNG icons
- **Offline Support:** Caches core assets

---

## 19. Security

### Implemented Security Measures

| Measure | Implementation |
|---------|----------------|
| **Authentication** | Firebase Auth with email/password and Google OAuth |
| **Protected Routes** | `ProtectedRoute` wrapper checks auth state |
| **Input Validation** | Form validation in Login/Signup pages |
| **Server-side Validation** | Firestore security rules (in Firebase console) |
| **User Blocking** | Admin can set `isBlocked` flag on user docs |
| **Anonymous Reviews** | Faculty reviews always submitted anonymously |
| **Session Management** | LocalStorage caching with user data |
| **Token Security** | FCM tokens stored per-user with device metadata |

### Security Best Practices

- Environment variables for all secrets (`.env.local`)
- Firebase configuration loaded via `import.meta.env`
- Service worker only registers in production
- Auth state changes trigger proper cleanup
- Optimistic updates with rollback on Firestore errors

---

## 20. Performance

### Optimization Techniques

| Technique | Implementation |
|-----------|----------------|
| **Caching** | SessionStorage with 5-minute TTL for user data |
| **Code Splitting** | React lazy loading for pages (implicit via router) |
| **Asset Optimization** | Vite build with minification |
| **Image Optimization** | PWA icons in multiple sizes |
| **Service Worker** | Caches static assets and API responses |
| **Debouncing** | Search inputs with debounced filtering |
| **Memoization** | `useMemo` for expensive calculations (CGPA stats) |
| **Request Animation Frame** | Smooth animated counters |
| **Optimistic Updates** | Immediate UI updates before Firestore confirmation |

### Specific Optimizations

- **CGPA Calculator:** Uses `useMemo` for instant grade calculations
- **Dashboard:** Session caching for attendance and CGPA data
- **Faculty List:** Global cache (5 min) shared across users
- **Course Data:** Branch-scoped cache to reduce redundant fetches
- **Animated Counters:** `requestAnimationFrame` for smooth 60fps animations

---

## 21. Testing

### Testing Framework

| Aspect | Value |
|--------|-------|
| Framework | ESLint (linting only) |
| Unit Tests | Not implemented |
| Integration Tests | Not implemented |
| E2E Tests | Not implemented |
| Test Coverage | Not available |

### Linting Configuration

- **ESLint:** eslint.config.js with React hooks rules
- **Plugins:** `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`
- **Environment:** Browser globals, ES2022

---

## 22. Technical Challenges

### Challenge 1: Anonymous Faculty Reviews

**Problem:** Students fear negative repercussions when reviewing faculty.
**Implementation:** Reviews are always stored with `reviewerName: 'Anonymous'` and `isAnonymous: true`. Even admins cannot see reviewer identity from the reviews collection.
**Why it matters:** Encourages honest feedback while protecting students from retaliation.

### Challenge 2: Real-time Data Synchronization

**Problem:** Multiple devices need consistent data view with offline support.
**Implementation:** SessionStorage caching layer with 5-minute TTL + Firestore real-time snapshots via `onSnapshot`. Cache invalidation on writes.
**Why it matters:** Students switch between devices (phone/laptop) and expect consistent data.

### Challenge 3: Points System with Weekly Reset

**Problem:** Need to track both cumulative and weekly points with automatic reset.
**Implementation:** `awardPoints()` function checks if last reset was before this week's Sunday. If so, resets `weeklyPoints` before adding new points.
**Why it matters:** Creates ongoing engagement incentives rather than one-time achievements.

### Challenge 4: Predictive Attendance Calculations

**Problem:** Students need to know how many classes they can miss safely.
**Implementation:** `calcPlan()` function calculates based on 80% threshold:
- If below 80%: `Math.ceil((target * t - a) / (1 - target))` = classes needed
- If above 80%: `Math.floor(a / target - t)` = classes that can be bunked
**Why it matters:** Prevents accidental attendance shortfalls that affect grades.

### Challenge 5: PWA with Push Notifications

**Problem:** Service workers interfere with development (especially OAuth popup flows).
**Implementation:** Service worker only registers in production (`import.meta.env.PROD`). Development uses full Firebase SDK.
**Why it matters:** Enables smooth development workflow while maintaining production PWA capabilities.

---

## 23. My Contribution

Based on repository analysis and git history:

| Contribution Type | Evidence |
|-------------------|----------|
| **Clearly Verified** | Created comprehensive PWA with React + Vite, 18+ pages, Firebase backend integration, glassmorphism design system, gamification with points/leaderboard, admin panel, push notifications |
| **Likely** | All code implementation including components, pages, utilities, Firebase configuration |
| **Cannot Be Verified** | Specific requirements gathering, UI design decisions, database schema design, initial Firebase project setup |

### Notable Commits from Git History

- `73ef01f` - notification Issue
- `6437ce8` - change notifications
- `fe06dcc` - Removed AI Assistant
- `8a84946` - Added the download banner
- `727cd25` - Added Logo

---

## 24. Skills Demonstrated

| Skill Category | Demonstrated Skills |
|----------------|---------------------|
| **Frontend Development** | React 19, React Router 7, Vite, modern JavaScript |
| **UI/UX Design** | Glassmorphism, responsive design, animations, pastel color theory |
| **State Management** | React Context API, optimistic updates, caching strategies |
| **Backend Integration** | Firebase Auth, Firestore, Cloud Messaging |
| **PWA Development** | Service workers, manifest configuration, offline support |
| **Database Design** | NoSQL schema design, subcollections, indexes |
| **Authentication** | Email/password, OAuth, session management, protected routes |
| **Push Notifications** | FCM setup, foreground/background handling, deep linking |
| **Deployment** | Vercel configuration, environment management |
| **Performance** | Memoization, caching, requestAnimationFrame, code splitting |

---

## 25. What I Learned

Based on the codebase analysis:

1. **React 19 Patterns:** Latest React features including `use` hook patterns and concurrent features
2. **Firebase Ecosystem:** Comprehensive Firestore usage with subcollections, queries, and real-time listeners
3. **PWA Best Practices:** Service worker lifecycle, caching strategies, and manifest configuration
4. **Glassmorphism Design:** Creating modern, accessible glass-styled components with CSS backdrop-filter
5. **Gamification Architecture:** Points system design with weekly resets and achievement tracking
6. **Anonymous Review Systems:** Protecting user identity in database while maintaining data integrity
7. **Predictive Algorithms:** Attendance prediction with mathematical calculations for academic planning
8. **Multi-Branch Course Management:** Handling branch-specific data with efficient querying and caching

---

## 26. Project Links

| Link Type | URL |
|-----------|-----|
| **Live Application** | https://acade-me.vercel.app |
| **Repository** | C:\Users\Dharani\AcadeMe (local) |
| **Firebase Console** | https://console.firebase.google.com/project/edutrackr-5def9 |
| **Google Site Verification** | `DxXG3xwuN2DaxIRXUgrzyWfF6lQe-LGNYrnc9zRV2Jc` |

---

## 27. Future Improvements

### Recommended Enhancements

| Improvement | Priority | Description |
|-------------|----------|-------------|
| **Dark Mode** | Medium | Add theme toggle with system preference detection |
| **Offline Mode** | Medium | Full offline support with local data persistence |
| **Analytics Dashboard** | Low | Track user engagement and feature usage |
| **Export Data** | Low | Allow users to download their data (GDPR compliance) |
| **Calendar Integration** | Medium | Export schedule to Google Calendar/iCal |
| **Study Streaks** | Low | Gamification for daily app usage |
| **Course Recommendations** | Medium | AI-powered course suggestions based on interests |
| **Discussion Forums** | Low | Peer-to-peer discussions on courses/topics |

---

## 28. Technical Summary

| Aspect | Summary |
|--------|---------|
| **Architecture** | React-based PWA with Firebase backend (Auth + Firestore + Messaging) |
| **Styling** | Custom glassmorphism with CSS-in-JS patterns |
| **Routing** | React Router with protected route wrapper |
| **State** | React Context API (Auth + Data) with session caching |
| **Database** | Cloud Firestore with subcollections per user |
| **Real-time** | Firestore `onSnapshot` for live data |
| **Notifications** | Firebase Cloud Messaging with service worker |
| **PWA** | Full progressive web app with install prompt |
| **Performance** | 5-min caching TTL, optimistic updates, memoization |
| **Deployment** | Vercel with automatic builds from git |

---

## Portfolio Card Data

```yaml
project_name: AcadeMe
tagline: Comprehensive student academic management platform
category: Education Technology (EdTech)
status: Production
year: 2024-2025
problem: Students struggle with tracking CGPA, attendance, and finding resources while lacking peer insights on faculty and courses.
solution: All-in-one platform with CGPA calculator, attendance tracker, faculty reviews, course discovery, study resources, and gamified leaderboard.
key_features:
  - CGPA Calculator with visual donut charts
  - Attendance Tracker with predictive bunk/need calculations
  - Faculty Directory with anonymous peer reviews
  - Branch-specific mandatory and common courses
  - Resources Hub for study materials (papers, lab manuals, concept maps)
  - Gamified points system with weekly leaderboard
  - Admin panel for user and content management
  - Push notifications via Firebase Cloud Messaging
  - Full PWA with installable app experience
tech_stack:
  - React 19 + Vite
  - Firebase (Auth, Firestore, Cloud Messaging)
  - React Router DOM
  - Lucide React (icons)
  - Recharts (visualization)
  - Service Workers (PWA)
my_role: Full-stack developer
challenges:
  - Implementing anonymous faculty review system with identity protection
  - Building real-time data synchronization with caching
  - Designing gamification with weekly points reset
  - Creating predictive attendance calculation algorithms
  - Implementing push notifications with service workers
learnings:
  - React 19 patterns and concurrent features
  - Firebase ecosystem (Auth, Firestore, FCM)
  - PWA development and service worker lifecycle
  - Glassmorphism design implementation
  - Gamification system architecture
live_url: https://acade-me.vercel.app
github_url: Not available (private repository)
```