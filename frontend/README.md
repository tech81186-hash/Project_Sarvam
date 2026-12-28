# MATHORA — Learn. Explore. Understand.

\<p align="center">   \<img src="frontend/public/images/mathora-logo.png" alt="MATHORA Logo" width="600"/> \</p>

\<p align="center">   \<strong>An adaptive, multilingual AI-powered mathematics tutor for children.\</strong> \</p>

\<p align="center">
&#x20; \<a href="[https://mathevobyteju.vercel.app/](https://mathevobyteju.vercel.app/)">🚀 Live Demo\</a> •
&#x20; \<a href="[https://github.com/tech81186-hash/Project_Sarvam](https://github.com/tech81186-hash/Project_Sarvam)">GitHub Repository\</a>
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/AI-Sarvam%20AI-orange](https://img.shields.io/badge/AI-Sarvam%20AI-orange)" alt="Sarvam AI"/>
&#x20; \<img src="[https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-blue](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-blue)" alt="React"/>
&#x20; \<img src="[https://img.shields.io/badge/Backend-FastAPI-009688](https://img.shields.io/badge/Backend-FastAPI-009688)" alt="FastAPI"/>
&#x20; \<img src="[https://img.shields.io/badge/Deployment-Vercel%20%2B%20Render-black](https://img.shields.io/badge/Deployment-Vercel%20%2B%20Render-black)" alt="Deployment"/>
&#x20; \<img src="[https://img.shields.io/badge/License-MIT-green](https://img.shields.io/badge/License-MIT-green)" alt="MIT License"/>
\</p>

---

## 🌟 Overview

MATHORA is an interactive mathematics learning platform designed to help children understand mathematics through personalized practice, adaptive difficulty, multilingual explanations, and AI-assisted tutoring.

Instead of providing every learner with the same sequence of questions, MATHORA tracks performance across individual mathematical topics and adjusts practice difficulty according to the learner's progress.

The goal is to make mathematics more accessible, engaging, and understandable for young learners.

## 🎯 Problem Statement

Many children struggle with mathematics because:

- Learning applications often provide the same difficulty level to every learner.
- Students may memorize answers without understanding the underlying concepts.
- Language barriers make mathematical explanations difficult to understand.
- Students need immediate feedback and guidance when they make mistakes.
- Learners need a way to understand their progress and identify weaker topics.

## 💡 Our Solution

MATHORA addresses these challenges through an adaptive, multilingual learning experience.

- **Adaptive Learning:** Adjusts question difficulty using recent learning performance.
- **Topic-wise Mastery:** Tracks progress independently across mathematical topics.
- **AI-powered Tutoring:** Uses Sarvam AI to provide contextual explanations.
- **Multilingual Learning:** Supports English, Hindi, and Marathi.
- **Interactive Practice:** Provides questions, hints, answer checking, and feedback.
- **Progress Tracking:** Tracks overall learning progress and topic-specific mastery.

## 🏆 Hackathon Track

**Track:** Learn a New Skill — Resolution 04

**Challenge:** Build a tutor or practice application for learning something new.

MATHORA addresses this challenge by providing a personalized mathematics tutor that adapts practice to each learner's performance and helps children understand mathematical concepts.

## ✨ Key Features

### 1. Adaptive Question Generation

Questions are generated according to the learner's grade, mathematical topic, and recent performance.

The learning engine considers recent accuracy and independent problem-solving when adjusting question difficulty.

### 2. Topic-specific Learning Progress

Each mathematical topic has its own mastery and difficulty progression.

For example, a learner may be more confident in addition than multiplication. MATHORA tracks these independently instead of assuming equal understanding across all topics.

### 3. AI-powered Explanations

Sarvam AI provides explanations and learning guidance when learners submit incorrect answers.

Mathematical answers are independently validated by the backend rather than relying on AI to determine correctness.

### 4. Multilingual Support

Currently supported languages:

- English
- Hindi
- Marathi

### 5. Hints and Feedback

Learners can request hints and receive feedback after submitting answers.

The application encourages learning from mistakes instead of simply marking answers wrong.

### 6. Learning Progress

MATHORA tracks:

- Overall learning mastery
- Topic-wise mastery
- Accuracy
- Number of attempts
- Learning levels

### 7. Responsive Interface

The application is designed to work across:

- Smartphones
- Tablets
- Laptops
- Desktop computers

## 🛠️ Technology Stack

| Layer                | Technology      |
| -------------------- | --------------- |
| Frontend             | React           |
| Programming Language | TypeScript      |
| Build Tool           | Vite            |
| Styling              | CSS             |
| Backend              | Python, FastAPI |
| AI Integration       | Sarvam AI       |
| Database             | SQLite          |
| Frontend Deployment  | Vercel          |
| Backend Deployment   | Render          |
| Version Control      | Git and GitHub  |

## 🏗️ System Architecture

```text
                 STUDENT
                    |
                    v
          REACT + TYPESCRIPT
                 VERCEL
                    |
                    v
              FASTAPI
               RENDER
                    |
           +--------+--------+
           |                 |
           v                 v
      LEARNING ENGINE    SARVAM AI
           |                 |
           v                 v
         SQLITE        AI EXPLANATIONS
           |
           v
     PROGRESS TRACKING
           |
           v
    ADAPTIVE QUESTIONS
```

**Important design principle:** Mathematical question generation and answer validation are handled by the backend learning engine. Sarvam AI is used as a tutoring and explanation component.

## 🌐 Live Application

| Component         | URL                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| MATHORA Website   | [https://mathevobyteju.vercel.app/](https://mathevobyteju.vercel.app/)                               |
| GitHub Repository | [https://github.com/tech81186-hash/Project_Sarvam](https://github.com/tech81186-hash/Project_Sarvam) |
| Backend Health    | [https://project-sarvam.onrender.com/health](https://project-sarvam.onrender.com/health)             |
| API Documentation | [https://project-sarvam.onrender.com/docs](https://project-sarvam.onrender.com/docs)                 |

## 📁 Project Structure

```text
Project_Sarvam/
│
├── backend/
│   ├── app/
│   │   ├── services/
│   │   │   ├── math_engine.py
│   │   │   ├── tutor.py
│   │   │   └── learning_engine.py
│   │   │
│   │   └── main.py
│   │
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   └── images/
│   │       └── mathora-logo.png
│   │
│   ├── src/
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   └── App.css
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Run Locally

### Prerequisites

- Python 3.10 or newer
- Node.js and npm
- Git
- Sarvam AI API key

### 1. Clone the Repository

```bash
git clone https://github.com/tech81186-hash/Project_Sarvam.git

cd Project_Sarvam
```

### 2. Backend Setup

Create a Python virtual environment:

**Windows PowerShell**

```powershell
python -m venv .venv

.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r backend/requirements.txt
```

Create a `.env` file in the project root:

```env
SARVAM_API_KEY=your_sarvam_api_key
```

Never commit your actual API key.

Start the backend:

```powershell
python -m uvicorn backend.app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```powershell
cd frontend

npm install
```

For local development, the frontend defaults to:

`http://127.0.0.1:8000`

Alternatively, create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Frontend URL:

`http://localhost:5173`

## 🔐 Environment Variables

### Backend

| Variable           | Description                              |
| ------------------ | ---------------------------------------- |
| `SARVAM_API_KEY`   | Sarvam AI API authentication key         |
| `FRONTEND_ORIGINS` | Comma-separated allowed frontend origins |

Example:

```env
SARVAM_API_KEY=your_api_key
FRONTEND_ORIGINS=http://localhost:5173
```

### Frontend

| Variable            | Description          |
| ------------------- | -------------------- |
| `VITE_API_BASE_URL` | Backend API base URL |

Example:

```env
VITE_API_BASE_URL=https://project-sarvam.onrender.com
```

**Security:** Never expose private API keys through frontend environment variables or commit them to GitHub.

## 🔌 API Endpoints

| Method | Endpoint                       | Purpose                    |
| ------ | ------------------------------ | -------------------------- |
| GET    | `/`                            | API welcome endpoint       |
| GET    | `/health`                      | Backend health check       |
| GET    | `/math/question/{question_id}` | Retrieve a math question   |
| POST   | `/math/check`                  | Check a math answer        |
| POST   | `/math/tutor`                  | AI-assisted tutoring       |
| POST   | `/learning/session`            | Create a learning session  |
| GET    | `/learning/next`               | Generate the next question |
| POST   | `/learning/hint`               | Request a learning hint    |
| POST   | `/learning/answer`             | Submit an answer           |
| GET    | `/learning/progress`           | Retrieve learning progress |
| GET    | `/learning/summary`            | Retrieve learning summary  |

Interactive API documentation is available at `/docs` when the backend is running.

## 🚀 Deployment Architecture

MATHORA uses a separate frontend and backend deployment architecture.

**Frontend — Vercel**

- Hosts the React application.
- Uses Vite for production builds.
- Connects to the backend through `VITE_API_BASE_URL`.

**Backend — Render**

- Hosts the FastAPI application.
- Handles mathematical question generation and answer validation.
- Integrates with Sarvam AI.
- Uses `FRONTEND_ORIGINS` for CORS configuration.

**Database — SQLite**

- Stores learning sessions, questions, and attempts.
- Current deployment uses local SQLite storage.

## ⚠️ Current Limitations

MATHORA is a hackathon MVP. Some areas require further development:

- The adaptive learning algorithm uses a heuristic mastery model and requires further educational validation.
- The current SQLite deployment does not guarantee persistent data across hosting restarts or redeployments.
- Render's free service may sleep after inactivity, causing cold-start delays.
- The owl companion and richer interactive learning experiences can be expanded.
- Curriculum alignment and learning effectiveness require testing with real learners and educators.
- Voice-based tutoring is not yet part of the current implementation.

## 🔮 Future Improvements

- Interactive animated AI owl tutor.
- Voice-based learning and spoken explanations.
- More mathematical topics and curriculum coverage.
- Improved adaptive learning using additional learning signals.
- Persistent cloud database.
- Parent and teacher dashboards.
- Detailed learning analytics.
- Support for more Indian languages.
- Accessibility improvements and expanded device testing.

## 🔒 Security Considerations

- API keys are stored as backend environment variables.
- Secrets and local database files are excluded through `.gitignore`.
- Mathematical answer validation is performed on the backend.
- Student accounts and personal profiles are not required for the current MVP.

## 📜 License

This project is licensed under the MIT License. See [LICENSE](LICENSE).

---

\<p align="center">
&#x20; \<strong>MATHORA — Learn. Explore. Understand.\</strong>
\</p>

\<p align="center">
&#x20; Making mathematics easier to learn, one question at a time. 💙
\</p>
