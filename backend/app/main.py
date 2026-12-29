import os
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.app.services.math_engine import get_question, check_answer
from backend.app.services.tutor import explain_math
from backend.app.services import learning_engine
from backend.app.services import ai_tutor

logger = logging.getLogger(__name__)


SUPPORTED_LANGUAGES = learning_engine.SUPPORTED_LANGUAGES

LANGUAGE_PATTERN = (
    r"^(en|hi|bn|gu|kn|ml|mr|od|pa|ta|te)$"
)


# -----------------------------
# LOCALIZED LEARNING FEEDBACK
# -----------------------------

FEEDBACK = {
    "en": {
        "correct": "Correct! Well done!",
        "incorrect": "Not quite. Let's learn from this and try again.",
        "explanation": "Excellent work! Keep learning."
    },
    "hi": {
        "correct": "सही जवाब! बहुत अच्छा!",
        "incorrect": "अभी सही नहीं है। चलो, इसे समझते हैं।",
        "explanation": "बहुत अच्छा! सीखते रहो।"
    },
    "bn": {
        "correct": "সঠিক উত্তর! খুব ভালো!",
        "incorrect": "এখনও ঠিক হয়নি। চলো, এটা বুঝে আবার চেষ্টা করি।",
        "explanation": "দারুণ কাজ! শিখতে থাকো।"
    },
    "gu": {
        "correct": "સાચો જવાબ! ખૂબ સરસ!",
        "incorrect": "હજુ સાચો જવાબ નથી. ચાલો, સમજીએ અને ફરી પ્રયત્ન કરીએ.",
        "explanation": "ખૂબ સરસ! શીખતા રહો."
    },
    "kn": {
        "correct": "ಸರಿಯಾದ ಉತ್ತರ! ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!",
        "incorrect": "ಇನ್ನೂ ಸರಿಯಾಗಿಲ್ಲ. ಇದನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸೋಣ.",
        "explanation": "ಅದ್ಭುತ! ಕಲಿಯುತ್ತಿರಿ."
    },
    "ml": {
        "correct": "ശരിയായ ഉത്തരം! വളരെ നന്നായി!",
        "incorrect": "ഇത് ശരിയായിട്ടില്ല. നമുക്ക് മനസ്സിലാക്കി വീണ്ടും ശ്രമിക്കാം.",
        "explanation": "മികച്ച പ്രവർത്തനം! പഠിച്ചുകൊണ്ടിരിക്കുക."
    },
    "mr": {
        "correct": "बरोबर! खूप छान!",
        "incorrect": "अजून बरोबर नाही. चला, समजून घेऊन पुन्हा प्रयत्न करूया.",
        "explanation": "खूप छान! शिकत राहा."
    },
    "od": {
        "correct": "ଠିକ୍ ଉତ୍ତର! ବହୁତ ଭଲ!",
        "incorrect": "ଏହା ଠିକ୍ ହୋଇନାହିଁ। ଚାଲ, ବୁଝି ପୁଣି ଚେଷ୍ଟା କରିବା।",
        "explanation": "ବହୁତ ଭଲ! ଶିଖି ଚାଲ।"
    },
    "pa": {
        "correct": "ਸਹੀ ਜਵਾਬ! ਬਹੁਤ ਵਧੀਆ!",
        "incorrect": "ਹਾਲੇ ਸਹੀ ਨਹੀਂ ਹੈ। ਆਓ, ਸਮਝ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੀਏ।",
        "explanation": "ਬਹੁਤ ਵਧੀਆ! ਸਿੱਖਦੇ ਰਹੋ।"
    },
    "ta": {
        "correct": "சரியான பதில்! மிகவும் நன்று!",
        "incorrect": "இன்னும் சரியாகவில்லை. இதைப் புரிந்துகொண்டு மீண்டும் முயற்சி செய்வோம்.",
        "explanation": "அருமை! தொடர்ந்து கற்றுக்கொள்ளுங்கள்."
    },
    "te": {
        "correct": "సరైన సమాధానం! చాలా బాగుంది!",
        "incorrect": "ఇంకా సరైన సమాధానం కాదు. అర్థం చేసుకుని మళ్లీ ప్రయత్నిద్దాం.",
        "explanation": "చాలా బాగా చేశారు! నేర్చుకుంటూ ఉండండి."
    }
}


# -----------------------------
# APPLICATION LIFESPAN
# -----------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    learning_engine.init_db()
    yield


app = FastAPI(
    title="MATHORA API",
    description="Adaptive multilingual mathematics learning platform",
    version="0.4.0",
    lifespan=lifespan,
)


# -----------------------------
# CORS CONFIGURATION
# -----------------------------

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
    language: str = Field(
        default="en",
        pattern=LANGUAGE_PATTERN
    )


class TutorRequest(BaseModel):
    question_id: str = Field(min_length=1, max_length=100)
    answer: str = Field(max_length=100)
    language: str = Field(
        default="en",
        pattern=LANGUAGE_PATTERN
    )


class LearningSessionRequest(BaseModel):
    grade: str = Field(min_length=1, max_length=30)
    age: int = Field(default=9, ge=1, le=15)
    language: str = Field(
        default="en",
        pattern=LANGUAGE_PATTERN
    )
    session_id: str | None = Field(
        default=None,
        max_length=100
    )


class LearningAnswerRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=100)
    question_id: str = Field(min_length=1, max_length=100)
    answer: str = Field(max_length=100)
    elapsed_ms: int = Field(ge=0, le=3600000)


class LearningHintRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=100)
    question_id: str = Field(min_length=1, max_length=100)


class AITutorChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    age: int = Field(ge=1, le=15)
    grade: str = Field(min_length=1, max_length=30)
    language: str = Field(default="en", pattern=LANGUAGE_PATTERN)
    history: list[dict] = Field(default_factory=list, max_length=6)


class AITutorSpeechRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2500)
    language: str = Field(default="en", pattern=LANGUAGE_PATTERN)


# -----------------------------
# GENERAL ENDPOINTS
# -----------------------------

@app.get("/")
async def root():
    return {
        "app": "MATHORA",
        "status": "running",
        "message": "Welcome to your adaptive mathematics tutor!",
        "supported_languages": list(SUPPORTED_LANGUAGES),
        "supported_age_range": {
            "minimum": 1,
            "maximum": 15
        }
    }


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "supported_languages": list(SUPPORTED_LANGUAGES)
    }


# -----------------------------
# EXISTING MATH ENDPOINTS
# -----------------------------

@app.get("/math/question/{question_id}")
async def fetch_math_question(
    question_id: str,
    language: str = "en"
):
    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported language"
        )

    question = get_question(question_id, language)

    if question is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    return question


@app.post("/math/check")
async def submit_math_answer(request: AnswerRequest):
    result = check_answer(
        request.question_id,
        request.answer,
        request.language
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    return result


@app.post("/math/tutor")
def math_tutor(request: TutorRequest):
    question = get_question(
        request.question_id,
        request.language
    )

    if question is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    result = check_answer(
        request.question_id,
        request.answer,
        request.language
    )

    if result["correct"]:
        return {
            "correct": True,
            "feedback": result["feedback"],
            "explanation": FEEDBACK[request.language]["explanation"]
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
    except Exception as exc:
        logger.warning(
            "Math tutor request failed. Exception type: %s",
            type(exc).__name__
        )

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
            age=request.age,
            language=request.language,
            session_id=request.session_id
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )


@app.get("/learning/next")
async def get_next_learning_question(session_id: str):
    try:
        return learning_engine.next_question(session_id)

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc)
        )


@app.post("/learning/hint")
async def get_learning_hint(request: LearningHintRequest):
    try:
        return learning_engine.request_hint(
            request.session_id,
            request.question_id
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc)
        )


@app.post("/learning/answer")
async def submit_learning_answer(request: LearningAnswerRequest):

    # Retrieve the original question.
    question = learning_engine.get_question_record(
        request.session_id,
        request.question_id
    )

    if question is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    # Retrieve the learner's saved session.
    session = learning_engine.get_session(request.session_id)

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    # Evaluate and persist the submitted answer.
    result = learning_engine.submit_answer(
        session_id=request.session_id,
        question_id=request.question_id,
        answer=request.answer,
        elapsed_ms=request.elapsed_ms
    )

    language = session["language"]

    localized_feedback = FEEDBACK.get(
        language,
        FEEDBACK["en"]
    )

    result["feedback"] = localized_feedback[
        "correct" if result["correct"] else "incorrect"
    ]

    # Correct answer: show positive feedback.
    if result["correct"]:

        result["explanation"] = localized_feedback["explanation"]

        result["ai_available"] = False

    # Incorrect answer: request an age-adaptive AI explanation.
    else:
        try:
            result["explanation"] = explain_math(
                grade=question["grade"],
                topic=question["topic"],
                question=question["prompt"],
                student_answer=request.answer,
                language=language,
                age=session.get("age", 9),
                correct_answer=str(question["answer"]),
                previous_hint=(
                    question.get("last_hint")
                    if question.get("hint_used")
                    else None
                )
            )
            result["ai_available"] = True

        except Exception as exc:
            logger.warning(
                "Sarvam tutor request failed. Exception type: %s",
                type(exc).__name__
            )

            result["explanation"] = question["hint"]
            result["ai_available"] = False
            result.pop("hint", None)

    return result


# -----------------------------
# PROGRESS ENDPOINTS
# -----------------------------

@app.get("/learning/progress")
async def get_learning_progress(session_id: str):

    session = learning_engine.get_session(session_id)

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    return learning_engine.get_overall_progress(
        session_id,
        session["grade"]
    )



@app.get("/learning/history")
async def get_learning_history(session_id: str):
    session = learning_engine.get_session(session_id)

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    history = learning_engine.get_question_history(session_id)

    return {
        "session_id": session_id,
        "history": history,
        "total_questions": len(history),
    }


@app.get("/learning/summary")
async def get_learning_summary(session_id: str):

    session = learning_engine.get_session(session_id)

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    progress = learning_engine.get_overall_progress(
        session_id,
        session["grade"]
    )

    return {
        "session": session,
        "progress": progress,
        "message": "Learning summary retrieved successfully."
    }


# ADD NEW ENDPOINTS BELOW THIS LINE

@app.get("/learning/review")
async def get_learning_review(
    session_id: str,
    question_id: str
):
    session = learning_engine.get_session(session_id)

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    review = learning_engine.get_answer_review(
        session_id,
        question_id
    )

    if review is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found in this session"
        )

    return review


# -----------------------------
# DAY 4 AI TUTOR ENDPOINTS
# -----------------------------

@app.post("/ai-tutor/chat")
async def ai_tutor_chat(request: AITutorChatRequest):
    try:
        answer = ai_tutor.chat_with_tutor(
            message=request.message,
            age=request.age,
            grade=request.grade,
            language=request.language,
            history=request.history
        )
        return {
            "answer": answer,
            "language": request.language
        }

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except Exception:
        logger.exception("AI tutor chat failed")
        raise HTTPException(
            status_code=502,
            detail="The AI tutor is temporarily unavailable."
        )


@app.post("/ai-tutor/transcribe")
async def ai_tutor_transcribe(file: UploadFile = File(...)):
    allowed_types = {
        "audio/webm",
        "audio/ogg",
        "audio/mp4",
        "audio/mpeg",
        "audio/wav",
        "audio/x-wav",
        "audio/aac",
        "application/octet-stream",
    }

    try:
        content_type = (file.content_type or "").split(";", 1)[0].strip().lower()
        if content_type not in allowed_types:
            raise HTTPException(
                status_code=415,
                detail="Unsupported audio format."
            )

        audio_bytes = await file.read(8 * 1024 * 1024 + 1)

        if not audio_bytes:
            raise HTTPException(
                status_code=400,
                detail="Audio file is empty."
            )

        if len(audio_bytes) > 8 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="Audio file is too large."
            )

        result = ai_tutor.transcribe_audio(
            audio_bytes=audio_bytes,
            filename=file.filename or "recording.webm"
        )
        return result

    except HTTPException:
        raise

    except Exception:
        logger.exception("AI tutor transcription failed")
        raise HTTPException(
            status_code=502,
            detail="Speech transcription is temporarily unavailable."
        )

    finally:
        await file.close()


@app.post("/ai-tutor/speak")
async def ai_tutor_speak(request: AITutorSpeechRequest):
    try:
        audio = ai_tutor.generate_speech(
            text=request.text,
            language=request.language
        )
        return {
            "audio": audio,
            "format": "mp3",
            "language": request.language
        }

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except Exception:
        logger.exception("AI tutor speech generation failed")
        raise HTTPException(
            status_code=502,
            detail="Speech generation is temporarily unavailable."
        )
