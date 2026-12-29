
import os
import re

from dotenv import load_dotenv
from sarvamai import SarvamAI

load_dotenv()

API_KEY = os.getenv("SARVAM_API_KEY")


LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi",
    "bn": "Bengali",
    "gu": "Gujarati",
    "kn": "Kannada",
    "ml": "Malayalam",
    "mr": "Marathi",
    "od": "Odia",
    "pa": "Punjabi",
    "ta": "Tamil",
    "te": "Telugu",
}


def clean_tutor_response(text: str) -> str:
    if not isinstance(text, str):
        return "Let's try that step together."

    text = re.sub(r"```.*?```", "", text, flags=re.DOTALL)

    text = re.sub(
        r"\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}",
        r"\1/\2",
        text,
    )

    replacements = {
        r"\times": "times",
        r"\div": "divided by",
        r"\cdot": "times",
        r"\leq": "less than or equal to",
        r"\geq": "greater than or equal to",
        r"\neq": "not equal to",
        r"\sqrt": "square root of",
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    text = re.sub(r"\\\(|\\\)|\\\[|\\\]", "", text)
    text = text.replace("$$", "")

    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    text = re.sub(r"__(.*?)__", r"\1", text)
    text = re.sub(r"_(.*?)_", r"\1", text)
    text = re.sub(r"^\s*#{1,6}\s*", "", text, flags=re.MULTILINE)

    text = re.sub(r"^\s*[-*]\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"^\s*\d+[.)]\s+", "", text, flags=re.MULTILINE)

    text = re.sub(r"\s+", " ", text).strip()

    return text or "Let's try that step together."


def get_age_teaching_guidance(age: int) -> str:
    if age <= 3:
        return """
The learner is aged 1–3 and requires parent-guided learning.
Address the parent. Suggest one simple play-based activity
using familiar objects such as toys, blocks or fingers.
"""

    if age <= 6:
        return """
The learner is aged 4–6.
Use very short sentences and familiar objects.
Teach through counting, shapes and simple examples.
Avoid abstract terminology.
Give one small thinking step at a time.
"""

    if age <= 9:
        return """
The learner is aged 7–9.
Use simple school-level vocabulary.
Explain mathematical ideas with concrete examples.
Use objects, groups or visual representations.
"""

    if age <= 12:
        return """
The learner is aged 10–12.
Use clear upper-primary explanations.
Explain the underlying mathematical concept.
Use small numerical examples where helpful.
"""

    return """
The learner is aged 13–15.
Use appropriate secondary-school vocabulary.
Explain the reasoning behind the concept.
Encourage logical thinking and independent problem-solving.
"""


def explain_math(
    grade: str,
    topic: str,
    question: str,
    student_answer: str,
    language: str = "en",
    age: int = 9,
    correct_answer: str = "",
    previous_hint: str | None = None,
) -> str:

    if not API_KEY:
        raise RuntimeError("Sarvam API key is not configured.")

    if language not in LANGUAGE_NAMES:
        language = "en"

    if not isinstance(age, int) or isinstance(age, bool):
        age = 9

    age = max(1, min(age, 15))

    client = SarvamAI(api_subscription_key=API_KEY)

    age_guidance = get_age_teaching_guidance(age)

    if previous_hint:
        hint_context = f"""
The learner has already seen this exact hint:
{previous_hint}

MANDATORY TEACHING CHANGE:

1. Identify the teaching method used in the previous hint.
2. Do NOT explain that method again.
3. Choose a genuinely different teaching representation.
4. Do not merely replace words with synonyms.
5. Introduce one new, useful reasoning step.
6. If the previous hint used repeated addition, use equal groups,
   an array, a visual arrangement or another distinct representation.
7. If it used counting, choose a suitable different representation.
8. Do not claim that the learner understood or misunderstood the hint.
"""
    else:
        hint_context = """
No hint has previously been shown.
Choose the clearest first teaching method for this question.
"""

    system_prompt = f"""
You are MATHORA, a patient and skilled mathematics tutor
for children.

LANGUAGE:
Always respond entirely in {LANGUAGE_NAMES[language]}.
Use natural, age-appropriate language.

LEARNER:
Age: {age}
Grade: {grade}

AGE GUIDANCE:
{age_guidance}

MATHEMATICAL ACCURACY:
1. Use the supplied correct answer for internal reasoning.
2. Never invent the learner's thinking or intentions.
3. Never claim a specific mistake without evidence.
4. Never change the original mathematical operation.
5. Do not reveal the final answer.
6. Do not contradict the question.

LEARNER ANSWER ACKNOWLEDGEMENT:
1. Acknowledge the learner's exact attempted answer explicitly.
2. Repeat the submitted answer accurately without changing,
   rounding, guessing or replacing it.
3. Make clear that the answer needs another look, without
   claiming that an incorrect answer is correct.
4. Never invent the learner's reasoning or assume why they
   submitted that answer.
5. Connect the teaching step to the actual question and the
   learner's submitted answer.
6. Do not reveal the correct final answer.

TEACHING METHOD:
1. Explain one important mathematical idea.
2. Use a concrete example when useful.
3. Give one useful thinking step.
4. Finish with one small question for the learner.
5. Be kind and never blame the learner.

HINT-AWARE TEACHING:
1. Follow the previous-hint instructions in the user message.
2. When a previous hint exists, change the teaching method,
   not merely the wording.
3. Never repeat the same explanation in different words.
4. Never assume the learner understood the previous hint.
5. When no previous hint exists, teach independently.

OUTPUT:
Use a few short sentences.
Do not use Markdown, headings or bullet lists.
Make the explanation easy to understand when read aloud.
Do not repeat the complete original question.
"""

    user_prompt = f"""
Topic: {topic}

Question:
{question}

Learner's attempted answer:
{student_answer}

Correct answer (internal use only):
{correct_answer}

PREVIOUS HINT AND TEACHING INSTRUCTIONS:
{hint_context}

The learner has submitted an incorrect answer.

Teach the learner using the required method.
Give one useful thinking step.
Finish with one small question.

Do not reveal the final answer.
"""

    response = client.chat.completions_v2(
        model="sarvam-105b",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    )

    content = response.choices[0].message.content

    return clean_tutor_response(content)
