
from backend.app.services import learning_engine as engine


def run_test():
    engine.init_db()

    session = engine.create_session(
        grade="Class 4",
        language="en"
    )

    session_id = session["session_id"]

    print("\nMATHORA ADAPTIVE DIFFICULTY TEST")
    print("--------------------------------")

    for number in range(1, 7):
        question = engine.next_question(session_id)

        record = engine.get_question_record(
            session_id,
            question["question_id"]
        )

        result = engine.submit_answer(
            session_id=session_id,
            question_id=question["question_id"],
            answer=record["answer"],
            elapsed_ms=15000
        )

        print(
            f"Question {number}: "
            f"Topic={question['topic_key']}, "
            f"Difficulty={question['difficulty']}, "
            f"Correct={result['correct']}"
        )

    progress = engine.get_overall_progress(
        session_id,
        "Class 4"
    )

    print("\nFINAL TOPIC PROGRESS")

    for topic, data in progress["topics"].items():
        print(
            f"{topic}: "
            f"Level={data['level']}, "
            f"Mastery={data['mastery']}%, "
            f"Accuracy={data['accuracy']}%"
        )

    print("\nOverall mastery:", progress["overall_mastery"], "%")


if __name__ == "__main__":
    run_test()
