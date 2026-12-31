# MATHORA — Learn. Explore. Understand.

<p align="center">
  <img src="frontend/public/images/mathora-logo.png" alt="MATHORA Logo" width="600"/>
</p>

<p align="center">
  <strong>An AI-powered, multilingual mathematics learning companion for children.</strong>
</p>

<p align="center">
  <a href="https://tejubymath90.vercel.app/">Live Demo</a> ·
  <a href="https://github.com/tech81186-hash/Project_Sarvam">GitHub Repository</a>
</p>

---

## Overview

**MATHORA** is an interactive mathematics learning platform designed to help children understand mathematical concepts through guided practice, visual learning and conversational AI assistance.

Instead of simply showing whether an answer is correct or incorrect, MATHORA aims to help learners understand mathematical concepts, identify mistakes and improve through guided practice.

The platform combines an adaptive learning experience with Sarvam AI language and speech technologies to make mathematics more accessible and engaging.

## Problem Statement

Many children struggle with mathematics because:

- Learning content is not always appropriate for their age or learning level.
- Traditional practice applications often focus on answers rather than understanding.
- Children may hesitate to ask questions when they do not understand a concept.
- Language barriers can make mathematical explanations difficult to follow.
- Generic learning experiences do not adequately address individual mistakes.

## Our Solution

MATHORA provides a child-friendly learning environment combining:

- Age-adaptive learning experiences.
- Grade-based mathematics topics.
- Interactive mathematics practice.
- An AI-powered tutor for explanations and questions.
- A conversational animated owl companion.
- Multilingual text and voice interactions.
- Mistake-aware feedback and learning progress.

Our objective is to make mathematics learning more understandable, interactive and accessible.

## Key Features

### 1. Age-Adaptive Learning

- Age selection from 1 to 15.
- Age-based learning profiles.
- Grade suggestions based on age.
- Learning content adapted to the selected learning level.
- Parent-guided learning experience for younger children.

### 2. Interactive Mathematics Learning

- Guided mathematical questions.
- Step-by-step explanations.
- Answer validation through the learning engine.
- Feedback when an answer is incorrect.
- Opportunities to retry and understand mistakes.
- Adaptive learning difficulty and topic progression.

### 3. AI Mathematics Tutor

Learners can ask mathematics-related questions and receive conversational explanations.

The AI tutor is designed to:

- Explain mathematical concepts.
- Help learners understand problem-solving steps.
- Answer follow-up questions.
- Support multilingual interactions.

### 4. Interactive Owl Companion

MATHORA includes a conversational owl companion designed to make learning more engaging.

- Animated owl interface.
- Child-friendly chat experience.
- Typed questions and responses.
- Spoken AI explanations.
- Voice-based interaction.

### 5. Voice Interaction

Learners can interact with the tutor using speech.

- Speech-to-text input using Saaras v4.
- Text-to-speech responses using Bulbul v4 Flash.
- Language-aware speech configuration.

### 6. Multilingual Learning

MATHORA has language support configured across its learning and AI tutor services for 11 supported languages, including English and 10 Indian languages.

| Language | Code |
|---|---|
| English | en |
| Hindi | hi |
| Bengali | bn |
| Gujarati | gu |
| Kannada | kn |
| Malayalam | ml |
| Marathi | mr |
| Odia | od |
| Punjabi | pa |
| Tamil | ta |
| Telugu | te |

Actual speech availability and quality can vary by model and language.

### 7. Learning Progress and Remediation

The learning experience includes functionality and design for:

- Previous-question history.
- Answer review.
- Topic-level learning progress.
- Mistake identification.
- Personalised remediation.
- Independent topic mastery.

## Sarvam AI Integration

MATHORA uses Sarvam AI technologies to support conversational learning and voice interaction.

### Core AI integrations

| Sarvam AI Product | Purpose |
|---|---|
| Sarvam-105B | AI-powered mathematics tutor and conversational explanations |
| Saaras v4 | Speech recognition and voice-question input |
| Bulbul v4 Flash | Text-to-speech and spoken tutor responses |

### Additional Sarvam products explored

| Product | Exploration |
|---|---|
| Sarvam Content Studio | Explored for AI-assisted content creation |
| Sarvam Voice Agents | Explored for conversational voice-agent capabilities |

These additional products are distinguished from the core runtime integrations.

### AI and Learning Architecture

MATHORA separates mathematical answer validation from generative AI responses.

- The deterministic learning engine handles structured questions and answer validation.
- The AI tutor provides conversational explanations and learning assistance.
- Speech services handle voice input and spoken output.

This separation helps avoid relying on generative AI for deterministic mathematical answer checking.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| AI Integration | Sarvam AI |
| Speech Recognition | Saaras v4 |
| Text-to-Speech | Bulbul v4 Flash |
| AI Tutor | Sarvam-105B |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git and GitHub |

## System Architecture

```text
+----------------------------------+
| MATHORA                          |
| React + TypeScript frontend      |
+----------------------------------+
                 |
                 v
+----------------------------------+
| FastAPI backend                  |
+----------------------------------+
       |             |            |
       v             v            v
+------------+ +------------+ +------------+
| Learning   | | AI Tutor   | | Speech     |
| engine     | | Sarvam     | | Saaras v4  |
|            | | 105B       | | Bulbul v4  |
+------------+ +------------+ +------------+
       \             |            /
        +------------+-----------+
                     |
                     v
+----------------------------------+
| SQLite database                  |
+----------------------------------+
```

## Project Structure

```text
Project_Sarvam/
+-- backend/
|   +-- app/
|   |   +-- main.py
|   |   +-- services/
|   |       +-- ai_tutor.py
|   |       +-- learning_engine.py
|   |       +-- math_engine.py
|   |       +-- tutor.py
|   +-- tests/
|   +-- requirements.txt
+-- frontend/
|   +-- public/
|   +-- src/
|   |   +-- pages/
|   |   |   +-- AITutor.tsx
|   |   +-- services/
|   |       +-- api.ts
|   +-- package.json
|   +-- vite.config.ts
+-- .gitignore
+-- README.md
```

**Note:** Environment files such as `.env` and `.env.local` are created locally and should not be committed to GitHub.

## Run Locally

### Prerequisites

- Python 3.10 or a compatible version required by backend dependencies.
- Node.js and npm.
- Git.
- A valid Sarvam AI API key for AI and speech features.

### 1. Clone the repository

```powershell
git clone https://github.com/tech81186-hash/Project_Sarvam.git
cd Project_Sarvam
```

### 2. Set up the Python environment

Run from the project root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
```

### 3. Configure backend environment variables

Create a `.env` file in the project root:

```env
SARVAM_API_KEY=your_sarvam_api_key
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Never commit your actual API key to GitHub.

### 4. Start the backend

From the project root:

```powershell
cd backend
python -m uvicorn app.main:app --reload
```

Backend address:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Start the frontend

Open another terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```powershell
npm run dev
```

Open the local URL displayed by Vite, normally:

```text
http://localhost:5173
```

## API Endpoints

MATHORA provides REST API endpoints through its FastAPI backend.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Root endpoint |
| GET | `/health` | Backend health check |
| GET | `/math/question/{question_id}` | Retrieve a mathematics question |
| POST | `/math/check` | Validate a mathematics answer |
| POST | `/math/tutor` | Mathematics tutoring assistance |
| POST | `/learning/session` | Create a learning session |
| GET | `/learning/next` | Retrieve the next learning question |
| POST | `/learning/hint` | Request a learning hint |
| POST | `/learning/answer` | Submit an answer |
| GET | `/learning/progress` | Retrieve learning progress |
| GET | `/learning/history` | Retrieve previous-question history |
| GET | `/learning/summary` | Retrieve a learning summary |
| GET | `/learning/review` | Review previous answers |
| POST | `/ai-tutor/chat` | Chat with the AI tutor |
| POST | `/ai-tutor/transcribe` | Convert voice input into text |
| POST | `/ai-tutor/speak` | Generate spoken tutor responses |

Interactive API documentation is available through FastAPI at `/docs` when the backend is running.

## Environment Variables

| Variable | Location | Purpose |
|---|---|---|
| `SARVAM_API_KEY` | Backend `.env` | Sarvam AI authentication |
| `FRONTEND_ORIGINS` | Backend `.env` | Allowed frontend origins |
| `VITE_API_BASE_URL` | Frontend `.env.local` | Backend API base URL |

**Security:** Never expose `SARVAM_API_KEY` in frontend code or commit actual API credentials to GitHub.

## Testing

### Backend tests

Run from the project root:

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

### Frontend production build

Run from the frontend directory:

```powershell
npm run build
```

The frontend build runs TypeScript checks and generates the production bundle.

## Security Considerations

MATHORA follows these basic security practices:

- Keep Sarvam AI credentials in backend environment variables.
- Never expose private API keys through frontend environment variables.
- Keep `.env` files out of version control.
- Configure CORS to allow only the required frontend origins.
- Validate user input on the backend.
- Avoid collecting or storing unnecessary personal information about children.

**Security status:** This is a hackathon prototype and has not undergone an independent security audit. These practices should not be interpreted as a security certification.

## Deployment

MATHORA uses a split deployment architecture:

- **Frontend:** Vercel.
- **Backend:** Render.
- **Database:** SQLite on the backend.
- **AI services:** Sarvam AI APIs.

The frontend communicates with the backend through the configured `VITE_API_BASE_URL`.

Configure the required environment variables in the respective hosting platforms before deployment.

## Future Improvements

- More interactive visual mathematics activities.
- Improved topic mastery analytics.
- More personalised remediation.
- More expressive owl animations and speech synchronisation.
- Expanded parent and educator features.
- Additional learning activities and curriculum coverage.
- Improved accessibility and mobile experience.
- More durable database storage and progress synchronisation.

## Current Limitations

MATHORA is an evolving educational prototype. The following areas require further development and validation:

- **Adaptive learning validation:** The current difficulty adaptation approach needs broader testing with learners across different ages and skill levels.
- **Learning data persistence:** SQLite is currently used for data storage. Durable persistence across hosting restarts and redeployments depends on the deployment storage configuration.
- **Curriculum coverage:** Question variety, topic coverage and grade-level alignment require further educational validation.
- **Learning outcomes:** Formal user studies are still needed to measure improvements in mathematical understanding and learning retention.
- **Voice interaction:** Speech recognition and speech generation may vary in accuracy depending on language, pronunciation, background noise and network conditions.
- **Owl companion:** The interactive voice experience can be expanded with more expressive animations and richer conversational behaviour.

These limitations represent opportunities for future development rather than claims of completed capabilities.

## Hackathon Project
**Event:** Sarvam AI Year-End Hackathon
**Track:** Learn a New Skill - Resolution 04
**Project:** MATHORA

MATHORA explores how Indian-language AI, speech technologies and adaptive learning can help children build mathematical understanding through an interactive tutor.

## Project Links

- **Live Demo:** https://tejubymath90.vercel.app/
- **GitHub Repository:** https://github.com/tech81186-hash/Project_Sarvam

---

<p align="center">
  <strong>MADE BY 🩵 Tejas Prajapati</strong>
</p>

<p align="center">
  <em>Learn. Explore. Understand.</em>
</p>
