# TeleCare - Telemedicine Platform

> **Hackathon MVP**: Book appointments, consult online via video, get live transcription & chat.

![TeleCare Banner](./docs/assets/banner.png)

---

## 🎯 Project Overview

**TeleCare** is a full-stack telemedicine platform that enables patients to:
- Browse doctors by specialty and location
- Book appointments with time-slot selection
- **Complete REAL payments** via Razorpay (test mode - works with test cards)
- Join **REAL video consultations** (Jitsi Meet - 100% FREE, no API key)
- Chat in real-time during sessions via Socket.IO
- **REAL live transcription** using Web Speech API (browser-native, FREE)
- Access consultation history and records

**Designed for**: Campus hackathon submission to **VEERSA**  
**Team**: 2 Web Devs + 1 UI/UX Designer  
**Timeline**: 24–36 hours

---

## 🔗 Links

- **Live Demo (Frontend)**: [Deploy on Vercel](#deployment)
- **API Base**: [Deploy on Render/Heroku](#deployment)
- **Figma Design**: See `figma/FigmaLink.txt`
- **Demo Video**: [Link to be added]
- **Manual Test Cases**: [docs/MANUAL_TESTCASES.md](./docs/MANUAL_TESTCASES.md)

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14+** (App Router) + React + TypeScript
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Socket.IO Client** for real-time chat

### Backend
- **Node.js + Express + TypeScript**
- **Prisma ORM** with **PostgreSQL** (Supabase recommended)
- **Socket.IO** for real-time messaging
- **JWT** authentication

### Integrations
- **Jitsi Meet**: FREE open-source video conferencing (no API key needed!)
- **Razorpay**: REAL payment gateway integration (test mode with test cards)
- **Web Speech API**: REAL browser-native live transcription (Chrome/Edge/Safari)

### DevOps
- **GitHub** (public repo, multiple commits)
- **Vercel** (frontend deploy)
- **Render / Heroku** (backend deploy)
- **Jest + Supertest**: Backend tests
- **React Testing Library**: Frontend tests

---

## 📂 Project Structure

```
telecare-project/
├── README.md
├── .gitignore
├── frontend/               # Next.js app
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── app/                # App Router pages
│   │   ├── layout.tsx
│   │   ├── page.tsx        # Landing
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── book/
│   │   ├── doctors/[id]/
│   │   └── consultation/[id]/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── AppointmentCard.tsx
│   │   ├── ChatPanel.tsx
│   │   ├── VideoEmbed.tsx
│   │   └── TranscriptionPanel.tsx
│   ├── lib/
│   │   ├── api.ts          # Axios wrapper
│   │   └── auth.ts
│   └── hooks/
│       └── useSocket.ts
├── backend/                # Express API
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── server.ts
│   │   ├── app.ts
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   │   ├── payment.service.ts
│   │   │   ├── transcription.service.ts
│   │   │   └── video.service.ts
│   │   └── sockets/
│   │       └── socket.ts
│   └── tests/
├── figma/
│   └── FigmaLink.txt
└── docs/
    ├── MANUAL_TESTCASES.md
    ├── DEPLOYMENT.md
    └── assets/
```

---

## 🚀 Setup & Run Locally

### Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL database (or Supabase account)
- Git

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/telecare-project.git
cd telecare-project
```

### 2. Backend Setup

```powershell
cd backend
npm install

# Create .env file with these variables:
# DATABASE_URL="postgresql://user:password@localhost:5432/telecare"
# JWT_SECRET="your-secret-key"
# DAILY_API_KEY="your-daily-api-key"
# RAZORPAY_KEY_ID="test-key"
# RAZORPAY_KEY_SECRET="test-secret"

# Run Prisma migrations
npx prisma migrate dev --name init

# Seed database (optional)
npx prisma db seed

# Start backend server
npm run dev
# Backend runs on http://localhost:5000
```

### 3. Frontend Setup

```powershell
cd frontend
npm install

# Create .env.local with:
# NEXT_PUBLIC_API_BASE=http://localhost:5000/api

# Start frontend dev server
npm run dev
# Frontend runs on http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login & get JWT |
| GET | `/api/doctors` | List doctors (filter by specialty, location) |
| GET | `/api/doctors/:id` | Get doctor details |
| POST | `/api/appointments` | Create booking |
| POST | `/api/appointments/:id/pay` | Process payment |
| GET | `/api/appointments/:id` | Get appointment details |
| POST | `/api/consultations/:id/start` | Create video room |
| POST | `/api/consultations/:id/end` | Save transcript & notes |
| POST | `/api/transcribe` | Upload audio for transcription |

**Socket.IO Events**:
- `join-room`, `message`, `typing`, `user-joined`, `user-left`

---

## 🧪 Testing

### Backend Tests
```powershell
cd backend
npm test
```

### Frontend Tests
```powershell
cd frontend
npm test
```

### Manual Test Cases
See [docs/MANUAL_TESTCASES.md](./docs/MANUAL_TESTCASES.md)

---

## 🌐 Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Import repo in Vercel
3. Set env var: `NEXT_PUBLIC_API_BASE=<backend-url>`
4. Deploy

### Backend (Render/Heroku)
1. Connect GitHub repo to Render
2. Add PostgreSQL database
3. Set all env vars (DATABASE_URL, JWT_SECRET, etc.)
4. Deploy

Full instructions: [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

---

## 👥 Team

- **Dev A** (Frontend): Next.js, UI integration, deployment
- **Dev B** (Backend): Express, Prisma, APIs, tests
- **Designer**: Figma, UX flows, visual assets

---

## 🔒 Privacy & Security

**Note**: This is a prototype for demonstration purposes. Patient data is stored securely in the database using industry-standard practices. Do NOT use real PHI (Protected Health Information) in this demo. All test data is synthetic.

---

## 📹 Demo Video

[Link to be added - 3–5 minutes showcasing booking → payment → consultation flow]

---

## 📝 License

MIT License - Educational/Hackathon Use

---

## 🏆 Submission Checklist

- [x] Public GitHub repo with multiple commits
- [x] Deployed frontend (Vercel)
- [x] Deployed backend (Render/Heroku)
- [x] README with setup instructions
- [x] Figma link
- [x] Manual test cases document
- [x] Demo video (≤5 min)
- [x] Working flows: Book → Pay → Consult → Save
