# AcadeMe - Project Details

## Quick Overview
**AcadeMe** is a Progressive Web Application (PWA) for student academic management. It helps students track CGPA, attendance, discover courses, review faculty, and earn points through gamification.

**Live URL:** https://acade-me.vercel.app

---

## What It Does

| Feature | Description |
|---------|-------------|
| **CGPA Calculator** | Track grades (S/A/B/C/D/E/F) with visual charts |
| **Attendance Tracker** | Monitor attendance with predictive "can bunk/need to attend" calculations |
| **Faculty Directory** | Browse and search faculty members |
| **Faculty Reviews** | Anonymous peer reviews of teaching patterns |
| **Course Discovery** | View mandatory and common courses by branch |
| **Resources Hub** | Access study materials (papers, manuals, concept maps, videos) |
| **Leaderboard** | Compete on points earned from contributions |
| **Admin Panel** | Manage users, faculty, courses, send notifications |
| **Push Notifications** | Firebase Cloud Messaging for updates |

---

## Tech Stack

**Frontend:** React 19 • Vite • React Router 7 • Lucide Icons • Recharts

**Backend:** Firebase Auth • Cloud Firestore • Cloud Messaging

**Deployment:** Vercel

**PWA:** Service Workers • Web Manifest • Installable

---

## Architecture

```
Browser (React) → Firebase Auth → Cloud Firestore
                ↓
            Service Worker (PWA/Notifications)
                ↓
         Firebase Cloud Messaging
```

---

## Database Collections

- **users** - Authentication & profile data
- **grades** - CGPA subjects (per user)
- **attendance** - Attendance tracking (per user)
- **faculty** - Faculty directory
- **facultyReviews** - Anonymous reviews
- **courses** - Branch curriculum
- **fcm_tokens** - Push notification tokens

---

## Key Pages (18 total)

| Route | Purpose |
|-------|---------|
| `/` | Splash screen |
| `/login` | Email/Google login |
| `/signup` | Registration |
| `/dashboard` | Main dashboard |
| `/calc` | CGPA calculator |
| `/attendance` | Attendance tracker |
| `/faculty` | Faculty directory |
| `/reviews` | Faculty reviews |
| `/resources` | Study materials |
| `/courses` | Mandatory courses |
| `/common-courses` | Cross-branch courses |
| `/profile` | User profile |
| `/settings` | Preferences |
| `/leaderboard` | Points ranking |
| `/admin` | Admin panel |

---

## Gamification Points

- Submit review: **25 pts**
- Report bug: **30 pts**
- Suggest feature: **20 pts**
- Suggest faculty: **15 pts**
- Comment on review: **5 pts**
- Like review: **2 pts**
- Call faculty: **3 pts**

---

## Authentication

- **Email/Password** - Firebase Auth
- **Google OAuth** - Sign in with Google
- **Session** - LocalStorage + Firestore real-time sync

---

## Design System

- **Style:** Glassmorphism (blur + transparency)
- **Colors:** Pastel pink, lavender, light blue
- **Fonts:** Inter, DM Sans
- **Components:** Glass cards, buttons, inputs, dropdowns
- **Responsive:** Mobile-first, collapsible sidebar

---

## Performance Optimizations

- 5-minute session cache for user data
- Optimistic UI updates
- Request animation frame for animations
- Service worker asset caching
- Memoized calculations (CGPA stats)

---

## Deployment

- **Platform:** Vercel
- **Build:** `npm run build` → outputs to `dist/`
- **Environment:** `.env.local` with Firebase credentials
- **PWA:** Service worker in production only

---

## Key Files

```
src/
├── App.jsx              # Main routing
├── firebase.js          # Firebase config
├── context/
│   ├── AuthContext.jsx  # Auth state
│   └── DataContext.jsx  # Data + caching
├── components/
│   └── GlassCard, GlassButton, etc.
└── pages/
    └── 18 page components
```

---

## Notable Challenges Solved

1. **Anonymous Reviews** - Reviews stored without reviewer identity
2. **Real-time Sync** - SessionStorage caching + Firestore listeners
3. **Weekly Points Reset** - Automatic reset on Sundays
4. **Attendance Prediction** - Math-based "can bunk/need to attend" logic
5. **PWA Notifications** - Service worker + FCM deep linking

---

## What I Built

✅ Full React PWA with 18+ pages  
✅ Firebase backend (Auth + Firestore + Messaging)  
✅ Glassmorphism UI design system  
✅ Gamification with points/leaderboard  
✅ Admin dashboard with full CRUD  
✅ Push notifications with deep linking  
✅ Predictive attendance algorithms  
✅ Anonymous review system  
✅ Responsive mobile design  

---

## Skills Demonstrated

React • Firebase • PWA • Service Workers • Context API • Responsive Design • Glassmorphism • Real-time Data • Push Notifications • Gamification • Admin Dashboards