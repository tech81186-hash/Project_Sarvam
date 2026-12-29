import pytest

from backend.app.services import learning_engine as engine


@pytest.fixture
def isolated_db(tmp_path, monkeypatch):
    """Give every test its own temporary SQLite database."""
    test_db = tmp_path / "mathora_test.db"
    monkeypatch.setattr(engine, "DB_PATH", test_db)
    engine.init_db()
    return test_db


@pytest.fixture
def session(isolated_db):
    return engine.create_session(
        grade="Class 4",
        language="en",
        age=9,
    )


@pytest.mark.parametrize("age", [4, 5, 9, 12, 15])
def test_create_session_accepts_independent_learning_ages(
    isolated_db, age
):
    result = engine.create_session("Class 4", "en", age=age)

    assert result["age"] == age
    assert result["session_id"]
    assert engine.get_session(result["session_id"])["age"] == age


@pytest.mark.parametrize(
    "age",
    [0, -1, 1, 2, 3, 16, 9.5, True, False, "9", None],
)
def test_create_session_rejects_invalid_or_parent_guided_ages(
    isolated_db, age
):
    with pytest.raises(ValueError):
        engine.create_session("Class 4", "en", age=age)


def test_create_session_rejects_unsupported_grade(isolated_db):
    with pytest.raises(ValueError, match="Unsupported grade"):
        engine.create_session("Class 99", "en", age=9)


def test_create_session_rejects_unsupported_language(isolated_db):
    with pytest.raises(ValueError, match="Unsupported language"):
        engine.create_session("Class 4", "xx", age=9)


def test_create_session_rejects_changing_existing_session_grade(
    isolated_db,
):
    created = engine.create_session(
        "Class 4", "en", session_id="session-grade-test", age=9
    )

    with pytest.raises(ValueError, match="another grade"):
        engine.create_session(
            "Class 5", "en", session_id=created["session_id"], age=10
        )


def test_next_question_creates_and_persists_question(session):
    result = engine.next_question(session["session_id"])

    assert result["question_id"]
    assert result["grade"] == "Class 4"
    assert result["age"] == 9
    assert result["question"]
    assert result["topic_key"] in engine.GRADE_TOPICS["Class 4"]
    assert result["hint_available"] is True

    saved = engine.get_question_record(
        session["session_id"],
        result["question_id"],
    )

    assert saved is not None
    assert saved["prompt"] == result["question"]
    assert saved["completed"] == 0


def test_next_question_rejects_unknown_session(isolated_db):
    with pytest.raises(ValueError, match="not found"):
        engine.next_question("unknown-session")


def test_question_difficulty_does_not_exceed_age_limit(session):
    question = engine.next_question(session["session_id"])
    profile = engine.get_age_profile(session["age"])

    assert question["difficulty"] <= profile["max_difficulty"]


def test_hints_progress_and_stop_at_level_three(session):
    question = engine.next_question(session["session_id"])
    question_id = question["question_id"]
    session_id = session["session_id"]

    hints = [
        engine.request_hint(session_id, question_id)
        for _ in range(4)
    ]

    assert [hint["hint_number"] for hint in hints] == [1, 2, 3, 3]
    assert all(hint["max_hints"] == 3 for hint in hints)
    assert hints[2]["hint"] == hints[3]["hint"]
    assert hints[3]["hints_remaining"] == 0

    saved = engine.get_question_record(session_id, question_id)

    assert saved["hint_used"] == 1
    assert saved["hint_count"] == 3
    assert saved["last_hint"] == hints[2]["hint"]


def test_hint_rejects_unknown_question(session):
    with pytest.raises(ValueError, match="not found"):
        engine.request_hint(
            session["session_id"],
            "unknown-question",
        )


def test_wrong_then_correct_answer_is_persisted(session):
    session_id = session["session_id"]
    question = engine.next_question(session_id)
    question_id = question["question_id"]

    saved = engine.get_question_record(session_id, question_id)
    correct_answer = saved["answer"]

    wrong_result = engine.submit_answer(
        session_id,
        question_id,
        "not-a-valid-number",
        -100,
    )

    assert wrong_result["correct"] is False
    assert wrong_result["attempt_number"] == 1
    assert wrong_result["can_continue"] is False

    correct_result = engine.submit_answer(
        session_id,
        question_id,
        correct_answer,
        9999999,
    )

    assert correct_result["correct"] is True
    assert correct_result["attempt_number"] == 2
    assert correct_result["can_continue"] is True

    review = engine.get_answer_review(session_id, question_id)

    assert review is not None
    assert len(review["attempts"]) == 2

    first, second = review["attempts"]

    assert first["submitted_answer"] == "not-a-valid-number"
    assert first["correct"] == 0
    assert first["elapsed_ms"] == 0

    assert second["submitted_answer"] == str(correct_answer).strip()
    assert second["correct"] == 1
    assert second["elapsed_ms"] == 3600000
    assert review["question"]["completed"] == 1


def test_completed_question_rejects_another_submission(session):
    session_id = session["session_id"]
    question = engine.next_question(session_id)

    saved = engine.get_question_record(
        session_id,
        question["question_id"],
    )

    engine.submit_answer(
        session_id,
        question["question_id"],
        saved["answer"],
        100,
    )

    with pytest.raises(ValueError, match="already been completed"):
        engine.submit_answer(
            session_id,
            question["question_id"],
            saved["answer"],
            100,
        )


def test_history_and_review_preserve_attempt_order(session):
    session_id = session["session_id"]
    question = engine.next_question(session_id)
    question_id = question["question_id"]

    saved = engine.get_question_record(session_id, question_id)

    engine.submit_answer(
        session_id, question_id, "incorrect-answer", 100
    )
    engine.submit_answer(
        session_id, question_id, saved["answer"], 200
    )

    history = engine.get_question_history(session_id)

    assert len(history) == 1
    assert history[0]["question_id"] == question_id
    assert history[0]["attempt_count"] == 2
    assert history[0]["latest_correct"] == 1
    assert history[0]["latest_submitted_answer"] == str(saved["answer"]).strip()

    review = engine.get_answer_review(session_id, question_id)

    assert len(review["attempts"]) == 2
    assert [
        attempt["attempt_number"] for attempt in review["attempts"]
    ] == [1, 2]


def test_history_is_isolated_between_sessions(isolated_db):
    first = engine.create_session("Class 4", "en", age=9)
    second = engine.create_session("Class 4", "en", age=10)

    question = engine.next_question(first["session_id"])

    assert len(engine.get_question_history(first["session_id"])) == 1
    assert engine.get_question_history(second["session_id"]) == []

    assert engine.get_question_record(
        second["session_id"],
        question["question_id"],
    ) is None

    assert engine.get_answer_review(
        second["session_id"],
        question["question_id"],
    ) is None


def test_review_returns_none_for_unknown_question(session):
    assert engine.get_answer_review(
        session["session_id"],
        "unknown-question",
    ) is None


def test_unknown_session_returns_none(isolated_db):
    assert engine.get_session("unknown-session") is None


def test_answer_2_is_rejected_when_stored_answer_is_7(session):
    session_id = session["session_id"]
    question = engine.next_question(session_id)
    question_id = question["question_id"]

    # Force a known expected answer so this test reproduces
    # the exact reported 2-versus-7 scenario.
    with engine.connect() as db:
        db.execute(
            """
            UPDATE learning_questions
            SET answer = ?
            WHERE question_id = ? AND session_id = ?
            """,
            ("7", question_id, session_id),
        )

    saved = engine.get_question_record(session_id, question_id)
    assert saved["answer"] == "7"

    wrong_result = engine.submit_answer(
        session_id, question_id, "2", 100
    )

    assert wrong_result["correct"] is False
    assert wrong_result["can_continue"] is False

    saved_after_wrong = engine.get_question_record(
        session_id, question_id
    )
    assert saved_after_wrong["completed"] == 0

    correct_result = engine.submit_answer(
        session_id, question_id, "7", 200
    )

    assert correct_result["correct"] is True
    assert correct_result["can_continue"] is True

    saved_after_correct = engine.get_question_record(
        session_id, question_id
    )
    assert saved_after_correct["completed"] == 1
