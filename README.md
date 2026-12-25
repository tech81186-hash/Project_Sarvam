

# MATHORA — Learn. Explore. Understand.

<p align="center">   <img src="frontend/public/images/mathora-logo.png" alt="MATHORA Logo" width="600"/> </p>

<p align="center">   An AI-powered, multilingual mathematics learning companion for students from UKG to Class 7. </p>

<p align="center">
<a href="https://mathevobyteju.vercel.app/">Live Demo</a> ·
<a href="https://github.com/tech81186-hash/Project_Sarvam">GitHub Repository</a> ·
<a href="https://project-sarvam.onrender.com/docs">API Documentation</a>
</p>

---

## Overview

MATHORA is an adaptive mathematics learning platform designed to help children understand mathematical concepts through guided practice, personalized feedback, and multilingual support.

Instead of simply marking answers right or wrong, MATHORA tracks learning progress and adjusts practice difficulty based on a student's performance.

**Hackathon:** Sarvam AI Year-End Hackathon
**Track:** Learn a New Skill — Resolution 04

## The Problem

Many children struggle with mathematics because:

- Learning platforms often provide limited personalized guidance.
- Language barriers make mathematical concepts harder to understand.
- Repeated exercises do not always adapt to a student's actual ability.
- Students may know whether an answer is correct without understanding why.

## Our Solution

MATHORA combines adaptive practice with AI-assisted explanations to make mathematics learning more accessible.

- Personalized mathematics practice.
- Adaptive question difficulty.
- Topic-specific and overall learning progress.
- English, Hindi, and Marathi support.
- Hints and explanations for incorrect answers.
- A child-friendly interface with an owl companion.

## Key Features

### Adaptive Learning

- Select a grade from UKG to Class 7.
- Practice different mathematical topics.
- Adjust question difficulty based on recent performance.
- Track progress independently for each topic.

### AI-Assisted Tutoring

- Uses Sarvam AI for contextual learning assistance.
- Provides explanations and hints.
- Uses deterministic backend answer validation rather than relying on AI to decide mathematical correctness.

### Multilingual Learning

- English
- Hindi
- Marathi

### Learning Progress

- Overall learning progress.
- Topic-level mastery.
- Accuracy and independent-solving indicators.
- Session persistence using anonymous session identifiers.

### Responsive Interface

Designed for mobile phones, tablets, laptops, and desktop screens.

## Technology Stack

| Layer             | Technology              |
| ----------------- | ----------------------- |
| Frontend          | React, TypeScript, Vite |
| Styling           | CSS                     |
| Backend           | Python, FastAPI         |
| Database          | SQLite                  |
| AI Integration    | Sarvam AI               |
| API Communication | REST                    |
| Frontend Hosting  | Vercel                  |
| Backend Hosting   | Render                  |
| Version Control   | Git, GitHub             |

## Architecture

```text
                 Student
                    |
                    v
          React + TypeScript UI
                    |
              REST API Calls
                    |
                    v
             FastAPI Backend
                    |
          +---------+---------+
          |         |         |
          v         v         v
      Learning   Math      Sarvam AI
      Engine     Engine    Tutor
          |         |         |
          +---------+---------+
                    |
                    v
                SQLite DB
```

**Important design principle:** AI supports explanations and tutoring, while mathematical answer generation and validation remain controlled by the backend.

## Live Application

| Component         | URL                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| Web Application   | [https://mathevobyteju.vercel.app/](https://mathevobyteju.vercel.app/)                               |
| Backend API       | [https://project-sarvam.onrender.com](https://project-sarvam.onrender.com)                           |
| API Documentation | [https://project-sarvam.onrender.com/docs](https://project-sarvam.onrender.com/docs)                 |
| GitHub Repository | [https://github.com/tech81186-hash/Project_Sarvam](https://github.com/tech81186-hash/Project_Sarvam) |

## Project Structure

```text
Project_Sarvam/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”‚   â”œâ”€â”€ learning_engine.py
â”‚   â”‚   â”‚   â”œâ”€â”€ math_engine.py
â”‚   â”‚   â”‚   â””â”€â”€ tutor.py
â”‚   â”‚   â””â”€â”€ main.py
â”‚   â””â”€â”€ requirements.txt
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ public/
â”‚   â”‚   â””â”€â”€ images/
â”‚   â”‚       â””â”€â”€ mathora-logo.png
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â”‚   â””â”€â”€ api.ts
â”‚   â”‚   â”œâ”€â”€ App.tsx
â”‚   â”‚   â””â”€â”€ App.css
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ .env.example
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

## Run Locally

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/tech81186-hash/Project_Sarvam.git
cd Project_Sarvam
```

### 2. Set up the backend

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
..venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Create a root `.env` file:

```env
SARVAM_API_KEY=your_sarvam_api_key
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Start the backend from the project root:

```bash
python -m uvicorn backend.app.main:app --reload
```

Backend: [http://127.0.0.1:8000](http://127.0.0.1:8000)

API documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: [http://localhost:5173](http://localhost:5173)

## Environment Variables

| Variable            | Location        | Purpose                  |
| ------------------- | --------------- | ------------------------ |
| `SARVAM_API_KEY`    | Backend `.env`  | Sarvam AI authentication |
| `FRONTEND_ORIGINS`  | Backend `.env`  | Allowed frontend origins |
| `VITE_API_BASE_URL` | Frontend `.env` | Backend API base URL     |

Never commit API keys or other secrets to GitHub.

## API Endpoints

| Method | Endpoint                       | Purpose                        |
| ------ | ------------------------------ | ------------------------------ |
| GET    | `/health`                      | Backend health check           |
| GET    | `/math/question/{question_id}` | Retrieve a math question       |
| POST   | `/math/check`                  | Check a math answer            |
| POST   | `/math/tutor`                  | Request tutoring assistance    |
| POST   | `/learning/session`            | Create a learning session      |
| GET    | `/learning/next`               | Get the next adaptive question |
| POST   | `/learning/hint`               | Request a hint                 |
| POST   | `/learning/answer`             | Submit an answer               |
| GET    | `/learning/progress`           | Retrieve learning progress     |
| GET    | `/learning/summary`            | Retrieve session summary       |

## Deployment

MATHORA uses a split deployment architecture:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** SQLite on the backend
- **AI:** Sarvam AI API

The deployed frontend connects to the backend through `VITE_API_BASE_URL`. The backend allows the deployed frontend origin through `FRONTEND_ORIGINS`.

## Current Limitations

This is a hackathon MVP, not a fully validated production education platform.

- Adaptive difficulty uses a heuristic model and needs broader educational validation.
- The current SQLite deployment does not guarantee durable data across hosting restarts or redeployments.
- Render's free service may sleep after inactivity.
- The owl companion and voice experience can be expanded.
- Curriculum alignment and question coverage require further validation.
- Learning outcomes have not yet been established through formal user studies.

## Security and Privacy

- API credentials are stored in backend environment variables.
- Secrets, local databases, and virtual environments are excluded from version control.
- Mathematical answer validation is performed by the backend.
- Anonymous session identifiers are used instead of requiring children's personal profiles.
- This MVP has not undergone an independent security audit.

## Future Improvements

- More mathematical topics and curriculum-aligned question banks.
- Improved adaptive learning using richer performance signals.
- Interactive owl companion with expressive animations.
- More extensive multilingual explanations and voice interaction.
- Durable database hosting and user progress synchronization.
- Accessibility improvements and structured learning assessments.

## Acknowledgements

Built for the Sarvam AI Year-End Hackathon under the **Learn a New Skill — Resolution 04** track.

<p align="center">   Made with curiosity and a love for learning. </p>
