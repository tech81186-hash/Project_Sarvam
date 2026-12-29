from types import SimpleNamespace

from backend.app.services import tutor


def test_explanation_prompt_acknowledges_exact_learner_answer(monkeypatch):
    captured = {}

    def fake_completion(**kwargs):
        captured["kwargs"] = kwargs

        return SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content="You entered 2. Let's count the groups together."
                    )
                )
            ]
        )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions_v2=fake_completion
        )
    )

    monkeypatch.setattr(tutor, "API_KEY", "test-key")
    monkeypatch.setattr(
        tutor,
        "SarvamAI",
        lambda **kwargs: fake_client,
    )

    result = tutor.explain_math(
        grade="Class 2",
        topic="Addition",
        question="Solve this problem: 8 + 5 = ?",
        student_answer="2",
        language="en",
        age=6,
        correct_answer="13",
    )

    messages = captured["kwargs"]["messages"]
    system_prompt = messages[0]["content"]
    user_prompt = messages[1]["content"]

    assert captured["kwargs"]["model"] == "sarvam-105b"
    assert "Learner's attempted answer:" in user_prompt
    assert "2" in user_prompt

    assert (
        "Acknowledge the learner's exact attempted answer"
        in system_prompt
    )

    assert result.startswith("You entered 2.")
