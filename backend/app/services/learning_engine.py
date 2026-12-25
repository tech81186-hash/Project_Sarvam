
import random
import sqlite3
import uuid

from datetime import datetime, timezone
from fractions import Fraction
from pathlib import Path


# --------------------------------------------------
# DATABASE
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = PROJECT_ROOT / "data"
DATA_DIR.mkdir(exist_ok=True)
DB_PATH = DATA_DIR / "mathora.db"

SUPPORTED_LANGUAGES = ("en", "hi", "mr")

GRADE_TOPICS = {
    "UKG": ["Counting"],
    "Class 1": ["Addition", "Subtraction"],
    "Class 2": ["Addition", "Subtraction"],
    "Class 3": ["Addition", "Subtraction", "Multiplication"],
    "Class 4": ["Multiplication", "Division"],
    "Class 5": ["Fractions", "Multiplication", "Division"],
    "Class 6": ["Decimals", "Fractions", "Percentages"],
    "Class 7": ["Algebra", "Integers", "Percentages"],
}

TOPIC_LABELS = {
    "en": {
        "Counting": "Counting",
        "Addition": "Addition",
        "Subtraction": "Subtraction",
        "Multiplication": "Multiplication",
        "Division": "Division",
        "Fractions": "Fractions",
        "Decimals": "Decimals",
        "Percentages": "Percentages",
        "Algebra": "Algebra",
        "Integers": "Integers",
    },
    "hi": {
        "Counting": "गिनती",
        "Addition": "जोड़",
        "Subtraction": "घटाव",
        "Multiplication": "गुणा",
        "Division": "भाग",
        "Fractions": "भिन्न",
        "Decimals": "दशमलव",
        "Percentages": "प्रतिशत",
        "Algebra": "बीजगणित",
        "Integers": "पूर्णांक",
    },
    "mr": {
        "Counting": "मोजणी",
        "Addition": "बेरीज",
        "Subtraction": "वजाबाकी",
        "Multiplication": "गुणाकार",
        "Division": "भागाकार",
        "Fractions": "अपूर्णांक",
        "Decimals": "दशांश",
        "Percentages": "टक्केवारी",
        "Algebra": "बीजगणित",
        "Integers": "पूर्णांक",
    },
}

PROMPTS = {
    "en": "Solve this problem:",
    "hi": "इस सवाल को हल करें:",
    "mr": "हे उदाहरण सोडवा:",
}

HINTS = {
    "en": {
        "Counting": "Think about the number that comes immediately after the given number.",
        "Addition": "Add the numbers step by step. You can start with the larger number.",
        "Subtraction": "Start with the first number and take away the second number.",
        "Multiplication": "Think about repeated addition or use your multiplication tables.",
        "Division": "Ask yourself: which number multiplied by the divisor gives the dividend?",
        "Fractions": "Look at the denominators. The two parts together make one whole.",
        "Decimals": "Line up the decimal points before adding.",
        "Percentages": "Remember that a percentage means a part out of 100.",
        "Algebra": "Use the opposite operation to isolate x.",
        "Integers": "Pay attention to the positive and negative signs.",
    },
    "hi": {
        "Counting": "दी गई संख्या के ठीक बाद आने वाली संख्या के बारे में सोचें।",
        "Addition": "संख्याओं को धीरे-धीरे जोड़ें। बड़ी संख्या से शुरू कर सकते हैं।",
        "Subtraction": "पहली संख्या में से दूसरी संख्या घटाएँ।",
        "Multiplication": "बार-बार जोड़ने या पहाड़ों का उपयोग करने के बारे में सोचें।",
        "Division": "सोचें: भाजक को किस संख्या से गुणा करने पर भाज्य मिलेगा?",
        "Fractions": "हर को ध्यान से देखें। दोनों हिस्से मिलकर एक पूरा बनाते हैं।",
        "Decimals": "जोड़ने से पहले दशमलव बिंदुओं को एक सीध में रखें।",
        "Percentages": "याद रखें, प्रतिशत का अर्थ 100 में से एक हिस्सा है।",
        "Algebra": "x को अकेला करने के लिए विपरीत गणितीय क्रिया का उपयोग करें।",
        "Integers": "धनात्मक और ऋणात्मक चिह्नों पर ध्यान दें।",
    },
    "mr": {
        "Counting": "दिलेल्या संख्येनंतर लगेच येणाऱ्या संख्येचा विचार करा.",
        "Addition": "संख्या टप्प्याटप्प्याने मिळवा. मोठ्या संख्येपासून सुरुवात करू शकता.",
        "Subtraction": "पहिल्या संख्येमधून दुसरी संख्या वजा करा.",
        "Multiplication": "पुनरावृत्तीची बेरीज किंवा पाढ्यांचा उपयोग करा.",
        "Division": "विचार करा: भाजकाला कोणत्या संख्येने गुणल्यास भाज्य मिळेल?",
        "Fractions": "छेदाकडे लक्ष द्या. दोन्ही भाग मिळून एक पूर्ण भाग होतो.",
        "Decimals": "बेरीज करण्यापूर्वी दशांश बिंदू एका रेषेत ठेवा.",
        "Percentages": "टक्केवारी म्हणजे 100 पैकी एक भाग हे लक्षात ठेवा.",
        "Algebra": "x ला स्वतंत्र करण्यासाठी विरुद्ध गणिती क्रिया वापरा.",
        "Integers": "धन आणि ऋण चिन्हांकडे लक्ष द्या.",
    },
}

FEEDBACK = {
    "en": {
        "correct": "Correct! Well done!",
        "incorrect": "Not quite. Let's learn from this and try again.",
    },
    "hi": {
        "correct": "सही जवाब! बहुत अच्छा!",
        "incorrect": "अभी सही नहीं है। चलिए समझते हैं और फिर कोशिश करते हैं।",
    },
    "mr": {
        "correct": "बरोबर उत्तर! छान काम केले!",
        "incorrect": "अजून बरोबर नाही. चला समजून घेऊ आणि पुन्हा प्रयत्न करूया.",
    },
}

LEVEL_NAMES = {
    1: "Foundation",
    2: "Beginner",
    3: "Intermediate",
    4: "Advanced",
    5: "Mastery",
}


def connect():
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db():
    with connect() as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS learning_sessions (
                session_id TEXT PRIMARY KEY,
                grade TEXT NOT NULL,
                language TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS learning_questions (
                question_id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                grade TEXT NOT NULL,
                topic TEXT NOT NULL,
                difficulty INTEGER NOT NULL,
                prompt TEXT NOT NULL,
                answer TEXT NOT NULL,
                hint TEXT NOT NULL,
                hint_used INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY(session_id)
                    REFERENCES learning_sessions(session_id)
            );

            CREATE TABLE IF NOT EXISTS learning_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                question_id TEXT NOT NULL,
                topic TEXT NOT NULL,
                difficulty INTEGER NOT NULL,
                correct INTEGER NOT NULL,
                attempt_number INTEGER NOT NULL,
                elapsed_ms INTEGER NOT NULL,
                hint_used INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY(session_id)
                    REFERENCES learning_sessions(session_id),
                FOREIGN KEY(question_id)
                    REFERENCES learning_questions(question_id)
            );

            CREATE INDEX IF NOT EXISTS idx_attempts_session_topic
            ON learning_attempts(session_id, topic);

            CREATE INDEX IF NOT EXISTS idx_questions_session
            ON learning_questions(session_id);
        """)

        # Safe migration for databases created by the previous version.
        columns = {
            row["name"]
            for row in db.execute(
                "PRAGMA table_info(learning_questions)"
            ).fetchall()
        }

        if "completed" not in columns:
            db.execute("""
                ALTER TABLE learning_questions
                ADD COLUMN completed INTEGER NOT NULL DEFAULT 0
            """)


def now():
    return datetime.now(timezone.utc).isoformat()


# --------------------------------------------------
# LEARNING SESSIONS
# --------------------------------------------------

def create_session(grade, language, session_id=None):
    if grade not in GRADE_TOPICS:
        raise ValueError("Unsupported grade")

    if language not in SUPPORTED_LANGUAGES:
        raise ValueError("Unsupported language")

    session_id = session_id or str(uuid.uuid4())

    with connect() as db:
        existing = db.execute(
            "SELECT * FROM learning_sessions WHERE session_id = ?",
            (session_id,)
        ).fetchone()

        if existing:
            if existing["grade"] != grade:
                raise ValueError("Session already belongs to another grade")

            if existing["language"] != language:
                db.execute(
                    "UPDATE learning_sessions SET language = ? WHERE session_id = ?",
                    (language, session_id)
                )
        else:
            db.execute("""
                INSERT INTO learning_sessions
                (session_id, grade, language, created_at)
                VALUES (?, ?, ?, ?)
            """, (session_id, grade, language, now()))

    return {
        "session_id": session_id,
        "grade": grade,
        "language": language,
    }


def get_session(session_id):
    with connect() as db:
        row = db.execute(
            "SELECT * FROM learning_sessions WHERE session_id = ?",
            (session_id,)
        ).fetchone()

    return dict(row) if row else None


def normalize_answer(value):
    try:
        return Fraction(str(value).strip())
    except (ValueError, ZeroDivisionError, TypeError):
        return None


# --------------------------------------------------
# QUESTION GENERATION
# --------------------------------------------------

def generate_problem(topic, difficulty, language):
    rng = random.SystemRandom()

    scale = {
        1: (5, 10),
        2: (10, 25),
        3: (25, 60),
        4: (60, 150),
        5: (100, 500),
    }

    low, high = scale[difficulty]
    prefix = PROMPTS[language]
    hint = HINTS[language][topic]

    if topic == "Counting":
        number = rng.randint(1, high)
        if language == "hi":
            prompt = f"{prefix} {number - 1} के बाद कौन-सी संख्या आती है?"
        elif language == "mr":
            prompt = f"{prefix} {number - 1} नंतर कोणती संख्या येते?"
        else:
            prompt = f"{prefix} What number comes after {number - 1}?"

        return prompt, str(number), hint

    if topic == "Addition":
        a, b = rng.randint(low, high), rng.randint(low, high)
        return f"{prefix} {a} + {b} = ?", str(a + b), hint

    if topic == "Subtraction":
        a = rng.randint(low, high)
        b = rng.randint(1, a)
        return f"{prefix} {a} - {b} = ?", str(a - b), hint

    if topic == "Multiplication":
        maximum = max(5, min(20, difficulty * 4))
        a = rng.randint(2, maximum)
        b = rng.randint(2, maximum)
        return f"{prefix} {a} × {b} = ?", str(a * b), hint

    if topic == "Division":
        divisor = rng.randint(2, max(3, difficulty * 3))
        answer = rng.randint(2, max(4, difficulty * 5))
        dividend = divisor * answer
        return f"{prefix} {dividend} ÷ {divisor} = ?", str(answer), hint

    if topic == "Fractions":
        denominator = rng.choice([2, 3, 4, 5, 6, 8, 10])
        numerator = rng.randint(1, denominator - 1)
        return (
            f"{prefix} {numerator}/{denominator} + "
            f"{denominator - numerator}/{denominator} = ?",
            "1",
            hint,
        )

    if topic == "Decimals":
        a = rng.randint(10, 999) / 100
        b = rng.randint(10, 999) / 100
        answer = round(a + b, 2)
        return f"{prefix} {a:.2f} + {b:.2f} = ?", str(answer), hint

    if topic == "Percentages":
        percentage = rng.choice([10, 20, 25, 50, 75])
        number = rng.choice([20, 40, 60, 80, 100, 200])

        if language == "hi":
            prompt = f"{prefix} {number} का {percentage}% कितना है?"
        elif language == "mr":
            prompt = f"{prefix} {number} चा {percentage}% किती आहे?"
        else:
            prompt = f"{prefix} What is {percentage}% of {number}?"

        answer = number * percentage // 100
        return prompt, str(answer), hint

    if topic == "Algebra":
        x = rng.randint(low, high)
        offset = rng.randint(2, 20)
        total = x + offset

        if language == "hi":
            prompt = f"{prefix} यदि x + {offset} = {total}, तो x ज्ञात करें।"
        elif language == "mr":
            prompt = f"{prefix} जर x + {offset} = {total}, तर x शोधा."
        else:
            prompt = f"{prefix} If x + {offset} = {total}, find x."

        return prompt, str(x), hint

    if topic == "Integers":
        a = rng.randint(-high, high)
        b = rng.randint(-high, high)
        return f"{prefix} {a} + ({b}) = ?", str(a + b), hint

    raise ValueError("Unsupported topic")


# --------------------------------------------------
# TOPIC PERFORMANCE AND ADAPTIVE DIFFICULTY
# --------------------------------------------------

def topic_performance(session_id, topic):
    with connect() as db:
        rows = db.execute("""
            SELECT
                correct,
                hint_used,
                elapsed_ms,
                difficulty,
                question_id,
                attempt_number
            FROM (
                SELECT
                    a.*,
                    ROW_NUMBER() OVER (
                        PARTITION BY question_id
                        ORDER BY id DESC
                    ) AS row_number
                FROM learning_attempts a
                WHERE session_id = ? AND topic = ?
            )
            WHERE row_number = 1
            ORDER BY id DESC
            LIMIT 5
        """, (session_id, topic)).fetchall()

    history = [dict(row) for row in rows]

    if not history:
        return {
            "attempts": 0,
            "accuracy": 0,
            "mastery": 0,
            "difficulty": 1,
            "history": [],
        }

    # One latest result per question prevents repeated submissions
    # from artificially inflating the sample size.
    correct_count = sum(item["correct"] for item in history)

    independent_count = sum(
        item["correct"] and not item["hint_used"]
        for item in history
    )

    accuracy = correct_count / len(history)
    independence = independent_count / len(history)

    mastery = round(
        (accuracy * 0.75 + independence * 0.25) * 100
    )

    # Preserve the last attempted difficulty instead of resetting
    # the learner to level 1 on every calculation.
    difficulty = history[0]["difficulty"]

    if len(history) >= 3:
        recent = history[:3]

        recent_accuracy = (
            sum(item["correct"] for item in recent) / len(recent)
        )

        recent_independence = (
            sum(
                item["correct"] and not item["hint_used"]
                for item in recent
            ) / len(recent)
        )

        if recent_accuracy >= 0.8 and recent_independence >= 0.6:
            difficulty = min(5, difficulty + 1)

        elif recent_accuracy < 0.4:
            difficulty = max(1, difficulty - 1)

    return {
        "attempts": len(history),
        "accuracy": round(accuracy * 100),
        "mastery": mastery,
        "difficulty": difficulty,
        "history": history,
    }


def choose_topic(session_id, grade):
    topics = GRADE_TOPICS[grade]

    performances = {
        topic: topic_performance(session_id, topic)
        for topic in topics
    }

    # Prioritise topics with less practice, then lower mastery.
    return min(
        topics,
        key=lambda topic: (
            performances[topic]["attempts"],
            performances[topic]["mastery"],
        )
    )


def get_overall_progress(session_id, grade):
    topics = GRADE_TOPICS[grade]

    topic_data = {
        topic: topic_performance(session_id, topic)
        for topic in topics
    }

    overall_mastery = round(
        sum(item["mastery"] for item in topic_data.values()) / len(topics)
    )

    levels = [
        item["difficulty"]
        for item in topic_data.values()
    ]

    overall_level = max(
        1,
        min(5, round(sum(levels) / len(levels)))
    )

    return {
        "grade": grade,
        "overall_level": overall_level,
        "overall_level_name": LEVEL_NAMES[overall_level],
        "overall_mastery": overall_mastery,
        "topics": {
            topic: {
                "level": item["difficulty"],
                "level_name": LEVEL_NAMES[item["difficulty"]],
                "mastery": item["mastery"],
                "attempts": item["attempts"],
                "accuracy": item["accuracy"],
            }
            for topic, item in topic_data.items()
        },
    }


# --------------------------------------------------
# NEXT QUESTION
# --------------------------------------------------

def next_question(session_id):
    session = get_session(session_id)

    if not session:
        raise ValueError("Learning session not found")

    grade = session["grade"]
    language = session["language"]

    topic = choose_topic(session_id, grade)
    performance = topic_performance(session_id, topic)
    difficulty = performance["difficulty"]

    prompt, answer, hint = generate_problem(
        topic,
        difficulty,
        language,
    )

    question_id = str(uuid.uuid4())

    with connect() as db:
        db.execute("""
            INSERT INTO learning_questions
            (question_id, session_id, grade, topic, difficulty,
             prompt, answer, hint, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            question_id,
            session_id,
            grade,
            topic,
            difficulty,
            prompt,
            answer,
            hint,
            now(),
        ))

    return {
        "question_id": question_id,
        "grade": grade,
        "topic": TOPIC_LABELS[language][topic],
        "topic_key": topic,
        "difficulty": difficulty,
        "difficulty_name": LEVEL_NAMES[difficulty],
        "question": prompt,
        "hint_available": True,
        "progress": get_overall_progress(session_id, grade),
    }


# --------------------------------------------------
# QUESTION LOOKUP AND HINT
# --------------------------------------------------

def get_question_record(session_id, question_id):
    with connect() as db:
        row = db.execute("""
            SELECT *
            FROM learning_questions
            WHERE question_id = ? AND session_id = ?
        """, (question_id, session_id)).fetchone()

    return dict(row) if row else None


def request_hint(session_id, question_id):
    question = get_question_record(session_id, question_id)

    if not question:
        raise ValueError("Question not found")

    if question["completed"]:
        raise ValueError("This question has already been completed")

    with connect() as db:
        db.execute("""
            UPDATE learning_questions
            SET hint_used = 1
            WHERE question_id = ? AND session_id = ?
        """, (question_id, session_id))

    return {"hint": question["hint"]}


# --------------------------------------------------
# ANSWER EVALUATION
# --------------------------------------------------

def submit_answer(session_id, question_id, answer, elapsed_ms):
    question = get_question_record(session_id, question_id)

    if not question:
        raise ValueError("Question not found")

    if question["completed"]:
        raise ValueError("This question has already been completed")

    submitted = normalize_answer(answer)
    expected = normalize_answer(question["answer"])

    correct = submitted is not None and submitted == expected

    safe_elapsed_ms = max(
        0,
        min(int(elapsed_ms), 3600000)
    )

    with connect() as db:
        attempt_number = db.execute("""
            SELECT COUNT(*)
            FROM learning_attempts
            WHERE session_id = ? AND question_id = ?
        """, (session_id, question_id)).fetchone()[0] + 1

        db.execute("""
            INSERT INTO learning_attempts
            (session_id, question_id, topic, difficulty,
             correct, attempt_number, elapsed_ms, hint_used, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            session_id,
            question_id,
            question["topic"],
            question["difficulty"],
            int(correct),
            attempt_number,
            safe_elapsed_ms,
            question["hint_used"],
            now(),
        ))

        if correct:
            db.execute("""
                UPDATE learning_questions
                SET completed = 1
                WHERE question_id = ? AND session_id = ?
            """, (question_id, session_id))

    session = get_session(session_id)

    progress = get_overall_progress(
        session_id,
        session["grade"]
    )

    performance = topic_performance(
        session_id,
        question["topic"]
    )

    language = session["language"]

    return {
        "correct": correct,
        "feedback": (
            FEEDBACK[language]["correct"]
            if correct
            else FEEDBACK[language]["incorrect"]
        ),
        "attempt_number": attempt_number,
        "topic_mastery": performance["mastery"],
        "topic_level": performance["difficulty"],
        "overall_progress": progress,
        "can_continue": correct,
    }
