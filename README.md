# زمر الجنة — Zomor Al Jannah

A full-stack Quran memorization academy management platform.

## Stack

- **Backend**: Node.js + Express + MongoDB (Mongoose)
- **Frontend**: Angular 19 (standalone components)
- **Auth**: JWT
- **File uploads**: Multer (audio recitations)
- **i18n**: Arabic (default, RTL) + English

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Angular CLI: `npm install -g @angular/cli`

---

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # edit MONGODB_URI, JWT_SECRET, etc.
node src/utils/seed.js  # create first admin user
node server.js
```

Backend runs on `http://localhost:3000`.

### Environment Variables (`.env`)

```
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/zomor_aljannah
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
UPLOADS_PATH=./uploads
MAX_FILE_SIZE=52428800
FRONTEND_URL=http://localhost:4200
```

### Default Admin Credentials

```
Email:    admin@zomor.com
Password: Admin@1234
```

---

## Frontend Setup

```bash
cd frontend
npm install
ng serve
```

Frontend runs on `http://localhost:4200`.

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register student |
| GET | `/api/auth/me` | Current user |
| GET | `/api/users` | List users (admin) |
| GET | `/api/courses` | List courses |
| POST | `/api/recitations` | Submit recitation (multipart) |
| PUT | `/api/recitations/:id/grade` | Grade recitation (teacher) |
| POST | `/api/attendance` | Record attendance (teacher) |
| GET | `/api/analytics/dashboard` | Admin dashboard stats |
| GET | `/api/analytics/leaderboard` | Student leaderboard |

Full API docs: see each module's `*.routes.js` file.

---

## User Roles

| Role | Access |
|------|--------|
| `admin` | Full platform access, user management, payments, salaries, analytics |
| `teacher` | Manage own courses, review/grade recitations, record attendance, assign homework |
| `student` | View courses, submit recitations, track progress, view payments |

## Features

- Audio recitation upload & in-browser recording (MediaRecorder API)
- Gamification: points + badge tiers (Bronze → Silver → Gold → Platinum)
- Student leaderboard
- Attendance tracking with bulk record
- Payment & salary management
- Analytics dashboard with aggregate stats
- Full Arabic/RTL + English/LTR i18n
- Responsive design (mobile + tablet + desktop)
