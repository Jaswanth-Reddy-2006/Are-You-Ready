# Are You Ready? 🚀

**The Intelligent AI Placement Readiness Operating System.**

"Are You Ready?" is a production-grade AI-powered platform designed to help candidates master their placement interviews. It combines high-fidelity voice synthesis, resume-aware adaptive intelligence, and real-time cinematic UX to simulate real-world recruiter interactions.

---

## 🌟 Key Features

### 🧠 Resume-Aware Intelligence
Our engine uses NLP to parse your resume and generate technical follow-up questions specifically tailored to your projects, skills, and experience.

### 🎙️ High-Fidelity Voice
Integrated with **ElevenLabs**, the platform offers natural, human-like voice synthesis with multiple AI personas (FAANG Interviewer, Startup Founder, Friendly Mentor).

### 📊 Real-time Readiness Engine
Track your performance as you speak. Monitor confidence scores, technical accuracy, and emotional resonance through our proprietary intelligence layer.

### 📜 Recruiter-Grade Reporting
Receive a comprehensive debrief after every interview. Get scored on technical depth, communication, and overall readiness with expert-level critiques.

### 🎨 Cinematic Experience
A premium, glassmorphic UI built with Next.js 15 and Framer Motion, featuring reactive audio waveforms and immersive interview environments.

---

## 🏗️ Technical Architecture

The platform is built as a scalable **Turborepo** monorepo:

- **Frontend**: Next.js 15 (App Router), Tailwind CSS, Framer Motion, Lucide React.
- **Backend API**: Node.js, Express, Socket.io (Real-time events).
- **AI Engine**: FastAPI (Python), OpenRouter LLMs, ElevenLabs TTS, ZMQ/REST.
- **Database**: PostgreSQL with Prisma ORM.
- **Infrastructure**: Redis (Caching), Docker & Docker Compose (Containerization).

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Python 3.10+
- Docker & Docker Compose
- API Keys: OpenRouter, ElevenLabs

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Jaswanth-Reddy-2006/Are-You-Ready.git
   cd Are-You-Ready
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up environment variables:**
   Copy `.env.example` to `.env` in the root and configure your keys.

4. **Run development mode:**
   ```bash
   pnpm dev
   ```

### Production Deployment

Deploy using Docker Compose:
```bash
docker-compose -f docker-compose.prod.yml up --build
```

---

## 🛡️ License
Built with intensity by the "Are You Ready?" Engineering Team.
© 2026 Are You Ready? AI Placement OS.
