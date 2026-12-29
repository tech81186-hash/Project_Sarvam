import logging
import os
from io import BytesIO

from dotenv import load_dotenv
from sarvamai import SarvamAI

load_dotenv()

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

TTS_LANGUAGE_CODES = {
    "en": "en-IN",
    "hi": "hi-IN",
    "bn": "bn-IN",
    "gu": "gu-IN",
    "kn": "kn-IN",
    "ml": "ml-IN",
    "mr": "mr-IN",
    "od": "od-IN",
    "pa": "pa-IN",
    "ta": "ta-IN",
    "te": "te-IN",
}

# Use explicit speaker IDs supported by the installed SDK.
TTS_SPEAKERS = {
    "en": "nupur_en_kids",
    "hi": "chhavi_hi_kids",
    "bn": "arnab_bn_conversation",
    "gu": "pooja_gu_conversational",
    "kn": "chaitra_kn_conversation",
    "ml": "ritu",
    "mr": "nilesh_mr_conversation",
    "od": "ritu",
    "pa": "anand_pa_conversation",
    "ta": "gokul_ta_narration",
    "te": "kavitha_te_conversation",
}


def get_client():
    api_key = os.getenv("SARVAM_API_KEY")

    if not api_key:
        raise RuntimeError("Sarvam API key is not configured.")

    return SarvamAI(api_subscription_key=api_key)


def get_age_guidance(age: int) -> str:
    if age <= 3:
        return (
            "This is parent-guided mode. Address the parent or caregiver, "
            "not the toddler. Suggest safe, playful, supervised activities. "
            "Do not expect the toddler to use a chat interface independently."
        )

    if age <= 6:
        return (
            "Use very short sentences, familiar objects, counting, shapes, "
            "and playful examples. Ask one simple question at a time."
        )

    if age <= 9:
        return (
            "Use simple school-level language and concrete everyday examples. "
            "Explain one step at a time and encourage the learner to try."
        )

    if age <= 12:
        return (
            "Use upper-primary explanations, clear mathematical vocabulary, "
            "worked examples, and guided reasoning."
        )

    return (
        "Use age-appropriate secondary-school mathematics vocabulary. "
        "Explain reasoning clearly and encourage independent problem solving."
    )


def chat_with_tutor(
    message: str,
    age: int,
    grade: str,
    language: str,
    history: list[dict] | None = None,
) -> str:
    if language not in LANGUAGE_NAMES:
        raise ValueError("Unsupported language.")

    system_prompt = f"""
You are Mathora Owl, a friendly and patient mathematics tutor.

Learner age: {age}
Learner grade: {grade}
Response language: {LANGUAGE_NAMES[language]}

Teaching guidance:
{get_age_guidance(age)}

Rules:
- Respond in the requested language.
- Focus on mathematics learning and closely related learning questions.
- Explain concepts step by step.
- Do not shame learners for mistakes.
- Do not immediately reveal an answer when a hint or guiding question
  would help the learner understand.
- Use age-appropriate examples.
- Keep responses concise and easy to understand when spoken aloud.
- If a question is unrelated to learning, politely guide the learner
  back to mathematics.
- Never claim to have performed an action you did not perform.
- Treat the learner's submitted answer as authoritative input.
- Never change, replace, guess, or invent the number or answer the learner submitted.
- When acknowledging a learner's answer, repeat the exact answer they provided.
- Do not say an answer is correct unless the available conversation provides
  enough information to verify it.
- For physical activities, such as counting raised fingers, objects, or movements,
  never claim to see or count anything unless visual input is actually provided.
- If you cannot observe a physical activity, ask the learner to report what they
  counted. Do not invent an observation or declare the result correct.
- If the learner's answer appears incorrect, acknowledge what they actually said
  and guide them with a short question or hint instead of falsely praising it.
- For ages 1 to 3, speak to the parent or caregiver.
"""

    messages = [{"role": "system", "content": system_prompt}]

    if history:
        for item in history[-6:]:
            role = item.get("role")
            content = item.get("content")

            if (
                role in ("user", "assistant")
                and isinstance(content, str)
                and content.strip()
            ):
                messages.append({
                    "role": role,
                    "content": content[:1500],
                })

    messages.append({
        "role": "user",
        "content": message,
    })

    response = get_client().chat.completions_v2(
        model="sarvam-105b",
        messages=messages,
        temperature=0.4,
        reasoning_effort="none",
        max_tokens=1000,
    )

    choices = getattr(response, "choices", None) or []

    if not choices:
        raise RuntimeError(
            "Sarvam returned no completion choices."
        )

    choice = choices[0]
    message_response = getattr(choice, "message", None)
    answer = getattr(message_response, "content", None)
    finish_reason = getattr(choice, "finish_reason", None)

    if not isinstance(answer, str) or not answer.strip():
        usage = getattr(response, "usage", None)

        prompt_tokens = getattr(usage, "prompt_tokens", None)
        completion_tokens = getattr(usage, "completion_tokens", None)

        logging.getLogger(__name__).error(
            "Sarvam returned empty content. "
            "finish_reason=%s prompt_tokens=%s completion_tokens=%s",
            finish_reason,
            prompt_tokens,
            completion_tokens,
        )

        raise RuntimeError(
            f"Sarvam returned empty content "
            f"(finish_reason={finish_reason})."
        )

    return answer.strip()


def transcribe_audio(audio_bytes: bytes, filename: str) -> dict:
    if not audio_bytes:
        raise ValueError("Audio recording is empty.")

    response = get_client().speech_to_text.transcribe(
        file=(filename, BytesIO(audio_bytes)),
        model="saaras:v4",
        mode="transcribe",
    )

    return {
        "transcript": response.transcript,
        "language_code": response.language_code,
    }


def generate_speech(text: str, language: str) -> str:
    if language not in TTS_LANGUAGE_CODES:
        raise ValueError("Unsupported language.")

    if not text.strip():
        raise ValueError("Speech text cannot be empty.")

    if len(text) > 2500:
        raise ValueError("Speech text is too long.")

    response = get_client().text_to_speech.convert(
        text=text,
        model="bulbul:v4-flash",
        language_code=TTS_LANGUAGE_CODES[language],
        speaker=TTS_SPEAKERS[language],
        output_audio_codec="mp3",
    )

    if not response.audios:
        raise RuntimeError("Speech generation returned no audio.")

    return response.audios[0]
