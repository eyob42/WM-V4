# Wudase Maryam V4

**A full-stack memorization platform for ውዳሴ ማርያም (Wudase Maryam)**

![Version](https://img.shields.io/badge/version-4.0.0-gold?style=flat-square) ![Next.js](https://img.shields.io/badge/Next.js-14.2.5-black?style=flat-square) ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=flat-square)

### 🌐 [Live Demo](https://wm-v4.vercel.app) | [GitHub](https://github.com/eyob42/WM-V4)

---

## 📖 About

Wudase Maryam V4 is a comprehensive web application designed to help users memorize the **Wudase Maryam** (Praise of Mary), a sacred Ethiopian Orthodox hymn written in Ge'ez. The platform uses modern learning techniques including spaced repetition, interactive tools, and progress tracking to make memorization effective and engaging.

### Key Highlights
- 🎯 **64 Stanzas** organized across 7 days of the week
- 📚 **7 Interactive Learning Tools** tailored for Ge'ez memorization
- 🧠 **Spaced Repetition System (SRS)** with 3 phases: Learning → Practice → Mastery
- ✅ **Server-side Exam System** with 95% similarity validation
- 🌍 **Multi-language Support**: Amharic, English, and Both
- 📊 **Progress Tracking** with XP, streaks, and mastery levels
- 📱 **Fully Responsive** design for mobile and desktop

---

## ✨ Features

| Feature | Status | Description |
|---------|--------|-------------|
| **User Authentication** | ✅ | Secure registration and login with bcrypt password hashing |
| **7 Learning Tools** | ✅ | Read, Listen, Flashcards, Fill-in-the-Blank, Type-it-Out, Match, Recite |
| **Exam System** | ✅ | Server-side similarity check (95% threshold) with 2-minute cooldown |
| **Spaced Repetition (SRS)** | ✅ | 3-phase system: Learning → Practice → Mastery |
| **Review Queue** | ✅ | Daily review cards based on SRS algorithm |
| **Dashboard** | ✅ | Real-time stats: Level, Mastered stanzas, XP, Due reviews |
| **Language Settings** | ✅ | Switch between Amharic, English, or Both |
| **Progress Tracking** | ✅ | View progress by day sections (Monday-Sunday) |
| **Mobile Responsive** | ✅ | Optimized for all screen sizes |
| **Audio Support** | ✅ | Ready for audio file integration |

---

## 🌐 Live Demo

**Try it now:** [https://wm-v4.vercel.app](https://wm-v4.vercel.app)

Create an account and start memorizing the sacred hymns!

---

## 🛠️ Installation

### Prerequisites
- **Node.js** 18+ and npm
- **MongoDB Atlas** account (free tier works)
- **Git**

### Step 1: Clone the Repository
```bash
git clone https://github.com/eyob42/WM-V4.git
cd WM-V4
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your credentials

### Step 4: Run Development Server
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## 🏗️ Tech Stack

**Frontend:** Next.js 14, React 18, Tailwind CSS, Framer Motion, Zustand

**Backend:** Next.js API Routes, NextAuth.js, MongoDB Atlas, Mongoose, bcryptjs

---

## 🎓 How It Works

### Learning Flow
1. Register/Login → 2. Start Learning → 3. Use 7 Tools → 4. Take Exam → 5. Review Daily

### Spaced Repetition System (SRS)
- **Learning Phase**: 1 day, 3 days
- **Practice Phase**: 7 days, 14 days
- **Mastery Phase**: 30 days, 60 days, 120 days

---

## 🔮 Future Enhancements

- [ ] Audio recordings for all 64 stanzas
- [ ] Social features (study groups, leaderboards)
- [ ] Offline mode with PWA
- [ ] Mobile apps (iOS/Android)
- [ ] Admin dashboard for content management

---

## 🚀 Deployment

This project is deployed on **Vercel** at [wm-v4.vercel.app](https://wm-v4.vercel.app)

### Deploy Your Own

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/eyob42/WM-V4)

**Required Environment Variables:**
- `MONGODB_URI` - Your MongoDB Atlas connection string
- `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
- `NEXTAUTH_URL` - Your deployment URL (e.g., https://your-app.vercel.app)

---

## 📧 Contact

- **GitHub**: [github.com/eyob42/WM-V4](https://github.com/eyob42/WM-V4)
- **Email**: eyobadigeh07@gmail.com

---

**☩ Made with devotion for the preservation of sacred tradition ☩**

⭐ Star this repo if you find it helpful!
