
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.app.services.math_engine import get_question, check_answer
from backend.app.services.tutor import explain_math
from backend.app.services import learning_engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    learning_engine.init_db()
    yield


app = FastAPI(
    title="MATHORA API",
    description="Adaptive multilingual mathematics learning platform",
    version="0.2.0",
    lifespan=lifespan,
)

import os

FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


# -----------------------------
# REQUEST MODELS
# -----------------------------

class AnswerRequest(BaseModel):
    question_id: str = Field(min_length=1, max_length=100)
    answer: str = Field(max_length=100)
    language: str = Field(default="en", pattern="^(en|hi|mr)$")


class TutorRequest(BaseModel):
    question_id: str = Field(min_length=1, max_length=100)
    answer: str = Field(max_length=100)
    language: str = Field(default="en", pattern="^(en|hi|mr)$")


class LearningSessionRequest(BaseModel):
    grade: str
    language: str = Field(default="en", pattern="^(en|hi|mr)$")
    session_id: str | None = Field(default=None, max_length=100)


class LearningAnswerRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=100)
    question_id: str = Field(min_length=1, max_length=100)
    answer: str = Field(max_length=100)
    elapsed_ms: int = Field(ge=0, le=3600000)


class LearningHintRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=100)
    question_id: str = Field(min_length=1, max_length=100)


# -----------------------------
# GENERAL ENDPOINTS
# -----------------------------

@app.get("/")
async def root():
    return {
        "app": "MATHORA",
        "status": "running",
        "message": "Welcome to your adaptive mathematics tutor!"
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}


# -----------------------------
# EXISTING MATH ENDPOINTS
# -----------------------------

@app.get("/math/question/{question_id}")
async def fetch_math_question(
    question_id: str,
    language: str = "en"
):
    if language not in ("en", "hi", "mr"):
        raise HTTPException(status_code=400, detail="Unsupported language")

    question = get_question(question_id, language)

    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    return question


@app.post("/math/check")
async def submit_math_answer(request: AnswerRequest):
    result = check_answer(
        request.question_id,
        request.answer,
        request.language
    )

    if result is None:
        raise HTTPException(status_code=404, detail="Question not found")

    return result


@app.post("/math/tutor")
def math_tutor(request: TutorRequest):
    question = get_question(
        request.question_id,
        request.language
    )

    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    result = check_answer(
        request.question_id,
        request.answer,
        request.language
    )

    if result["correct"]:
        return {
            "correct": True,
            "feedback": result["feedback"],
            "explanation": {
                "en": "Excellent work! You solved it correctly.",
                "hi": "बहुत अच्छा! आपने सही हल किया।",
                "mr": "खूप छान! तू बरोबर उत्तर सोडवलेस."
            }[request.language]
        }

    try:
        explanation = explain_math(
            grade=question["grade"],
            topic=question["topic"],
            question=question["question"],
            student_answer=request.answer,
            language=request.language
        )

        return {
            "correct": False,
            "feedback": result["feedback"],
            "hint": result["hint"],
            "explanation": explanation
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="The AI tutor is temporarily unavailable. Please try again."
        )


# -----------------------------
# ADAPTIVE LEARNING ENDPOINTS
# -----------------------------

@app.post("/learning/session")
async def create_learning_session(request: LearningSessionRequest):
    try:
        return learning_engine.create_session(
            grade=request.grade,
            language=request.language,
            session_id=request.session_id
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.get("/learning/next")
async def get_next_learning_question(session_id: str):
    try:
        return learning_engine.next_question(session_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@app.post("/learning/hint")
async def get_learning_hint(request: LearningHintRequest):
    try:
        return learning_engine.request_hint(
            request.session_id,
            request.question_id
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@app.post("/learning/answer")
async def submit_learning_answer(request: LearningAnswerRequest):
    question = learning_engine.get_question_record(
        request.session_id,
        request.question_id
    )

    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    session = learning_engine.get_session(request.session_id)

    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    result = learning_engine.submit_answer(
        session_id=request.session_id,
        question_id=request.question_id,
        answer=request.answer,
        elapsed_ms=request.elapsed_ms
    )

    language = session["language"]

    feedback = {
        "en": {
            "correct": "Correct! Well done!",
            "incorrect": "Not quite. Let's learn from this and try again."
        },
        "hi": {
            "correct": "सही जवाब! बहुत अच्छा!",
            "incorrect": "अभी सही नहीं है। चलो, इसे समझते हैं।"
        },
        "mr": {
            "correct": "बरोबर! खूप छान!",
            "incorrect": "अजून बरोबर नाही. चला, समजून घेऊया."
        }
    }

    result["feedback"] = feedback[language][
        "correct" if result["correct"] else "incorrect"
    ]

    if result["correct"]:
        result["explanation"] = {
            "en": "Excellent work! Keep learning.",
            "hi": "बहुत अच्छा! सीखते रहो।",
            "mr": "खूप छान! शिकत राहा."
        }[language]

    else:
        try:
            result["explanation"] = explain_math(
                grade=question["grade"],
                topic=question["topic"],
                question=question["prompt"],
                student_answer=request.answer,
                language=language
            )
        except Exception:
            # Deterministic hint remains available if Sarvam is unavailable.
            result["explanation"] = question["hint"]
            result["ai_available"] = False
        else:
            result["ai_available"] = True

        result["hint"] = question["hint"]

    return result


@app.get("/learning/progress")
async def get_learning_progress(session_id: str):
    session = learning_engine.get_session(session_id)

    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    return learning_engine.get_overall_progress(
        session_id,
        session["grade"]
    )


@app.get("/learning/summary")
async def get_learning_summary(session_id: str):
    session = learning_engine.get_session(session_id)

    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    progress = learning_engine.get_overall_progress(
        session_id,
        session["grade"]
    )

    return {
        "session": session,
        "progress": progress,
        "message": "Learning summary retrieved successfully."
    }
