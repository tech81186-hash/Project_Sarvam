from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.services import ai_tutor

client = TestClient(app)


def test_chat_endpoint(monkeypatch):
    def fake_chat(**kwargs):
        assert kwargs["message"] == "What is 5 plus 3?"
        assert kwargs["age"] == 9
        assert kwargs["language"] == "en"
        return "5 plus 3 equals 8."

    monkeypatch.setattr(
        ai_tutor,
        "chat_with_tutor",
        fake_chat,
    )

    response = client.post(
        "/ai-tutor/chat",
        json={
            "message": "What is 5 plus 3?",
            "age": 9,
            "grade": "Class 4",
            "language": "en",
        },
    )

    assert response.status_code == 200
    assert response.json()["answer"] == "5 plus 3 equals 8."


def test_chat_rejects_invalid_age():
    response = client.post(
        "/ai-tutor/chat",
        json={
            "message": "Hello",
            "age": 16,
            "grade": "Class 4",
            "language": "en",
        },
    )

    assert response.status_code == 422


def test_chat_rejects_invalid_language():
    response = client.post(
        "/ai-tutor/chat",
        json={
            "message": "Hello",
            "age": 9,
            "grade": "Class 4",
            "language": "xx",
        },
    )

    assert response.status_code == 422


def test_transcription_endpoint(monkeypatch):
    def fake_transcribe(audio_bytes, filename):
        assert audio_bytes == b"fake-audio"
        return {
            "transcript": "What is multiplication?",
            "language_code": "en-IN",
        }

    monkeypatch.setattr(
        ai_tutor,
        "transcribe_audio",
        fake_transcribe,
    )

    response = client.post(
        "/ai-tutor/transcribe",
        files={
            "file": (
                "recording.webm",
                b"fake-audio",
                "audio/webm;codecs=opus",
            )
        },
    )

    assert response.status_code == 200
    assert response.json()["transcript"] == "What is multiplication?"


def test_speech_endpoint(monkeypatch):
    monkeypatch.setattr(
        ai_tutor,
        "generate_speech",
        lambda text, language: "ZmFrZS1hdWRpbw==",
    )

    response = client.post(
        "/ai-tutor/speak",
        json={
            "text": "Hello, learner!",
            "language": "en",
        },
    )

    assert response.status_code == 200
    assert response.json()["audio"] == "ZmFrZS1hdWRpbw=="


def test_speech_rejects_invalid_language():
    response = client.post(
        "/ai-tutor/speak",
        json={
            "text": "Hello",
            "language": "xx",
        },
    )

    assert response.status_code == 422

def test_tutor_preserves_learner_answer_and_does_not_claim_visual_observation(
    monkeypatch,
):
    from types import SimpleNamespace

    captured = {}

    def fake_completion(**kwargs):
        captured["messages"] = kwargs["messages"]

        return SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content="You said 2. I cannot see your fingers, "
                                "so let's count together."
                    ),
                    finish_reason="stop",
                )
            ],
            usage=None,
        )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(completions_v2=fake_completion)
    )

    monkeypatch.setattr(ai_tutor, "get_client", lambda: fake_client)

    answer = ai_tutor.chat_with_tutor(
        message="2",
        age=8,
        grade="Class 3",
        language="en",
        history=[
            {
                "role": "assistant",
                "content": "How many fingers are still up?",
            }
        ],
    )

    messages = captured["messages"]
    system_prompt = messages[0]["content"]

    assert messages[-1] == {
        "role": "user",
        "content": "2",
    }

    assert "Never change, replace, guess, or invent" in system_prompt
    assert "never claim to see or count anything" in system_prompt
    assert "enough information to verify it" in system_prompt

    assert answer.startswith("You said 2.")
