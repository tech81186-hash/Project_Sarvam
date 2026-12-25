
# Project Sarvam - Deterministic Maths Engine
# Answer validation is deterministic. The AI tutor only explains.

SUPPORTED_LANGUAGES = ("en", "hi", "mr")

QUESTIONS = {
    "ukg_001": {
        "grade": "UKG",
        "topic": "Counting",
        "question": {
            "en": "You have 3 apples. You get 2 more. How many apples?",
            "hi": "आपके पास 3 सेब हैं। आपको 2 और मिले। अब कितने सेब हैं?",
            "mr": "तुझ्याकडे 3 सफरचंद आहेत. तुला आणखी 2 मिळाले. आता किती सफरचंद आहेत?"
        },
        "answer": "5",
        "hint": {
            "en": "Start at 3 and count two more: 4, 5.",
            "hi": "3 से शुरू करें और दो आगे गिनें: 4, 5।",
            "mr": "3 पासून पुढे दोन संख्या मोज: 4, 5."
        }
    },

    "class1_001": {
        "grade": "Class 1",
        "topic": "Addition",
        "question": {
            "en": "You have 4 balloons. Your friend gives you 3 more. How many balloons do you have?",
            "hi": "आपके पास 4 गुब्बारे हैं। आपका दोस्त आपको 3 और देता है। अब आपके पास कितने गुब्बारे हैं?",
            "mr": "तुझ्याकडे 4 फुगे आहेत. तुझा मित्र तुला आणखी 3 फुगे देतो. आता तुझ्याकडे किती फुगे आहेत?"
        },
        "answer": "7",
        "hint": {
            "en": "Start at 4 and count three more: 5, 6, 7.",
            "hi": "4 से शुरू करें और तीन आगे गिनें: 5, 6, 7।",
            "mr": "4 पासून पुढे तीन संख्या मोज: 5, 6, 7."
        }
    },

    "class2_001": {
        "grade": "Class 2",
        "topic": "Two-digit Addition",
        "question": {
            "en": "What is 23 + 15?",
            "hi": "23 + 15 कितना होता है?",
            "mr": "23 + 15 किती होतात?"
        },
        "answer": "38",
        "hint": {
            "en": "Add the ones (3 + 5) first, then the tens (20 + 10).",
            "hi": "पहले इकाई जोड़ें (3 + 5), फिर दहाई (20 + 10)।",
            "mr": "आधी एककांची बेरीज करा (3 + 5), नंतर दशकांची (20 + 10)."
        }
    },

    "class3_001": {
        "grade": "Class 3",
        "topic": "Addition",
        "question": {
            "en": "What is 25 + 14?",
            "hi": "25 + 14 कितना होता है?",
            "mr": "25 + 14 किती होतात?"
        },
        "answer": "39",
        "hint": {
            "en": "Add the ones first, then the tens.",
            "hi": "पहले इकाई जोड़ें, फिर दहाई।",
            "mr": "आधी एककांची बेरीज करा, नंतर दशकांची."
        }
    },

    "class4_001": {
        "grade": "Class 4",
        "topic": "Multiplication",
        "question": {
            "en": "What is 7 × 6?",
            "hi": "7 × 6 कितना होता है?",
            "mr": "7 × 6 किती होतात?"
        },
        "answer": "42",
        "hint": {
            "en": "Add 7 six times, or recall the 7 times table.",
            "hi": "7 को छह बार जोड़ें या 7 का पहाड़ा याद करें।",
            "mr": "7 ची सहा वेळा बेरीज करा किंवा 7 चा पाढा आठवा."
        }
    },

    "class5_001": {
        "grade": "Class 5",
        "topic": "Fractions",
        "question": {
            "en": "What is 1/2 + 1/2?",
            "hi": "1/2 + 1/2 कितना होता है?",
            "mr": "1/2 + 1/2 किती होतात?"
        },
        "answer": "1",
        "hint": {
            "en": "Two halves make one whole.",
            "hi": "दो आधे मिलकर एक पूरा बनाते हैं।",
            "mr": "दोन अर्धे मिळून एक पूर्ण होतो."
        }
    },

    "class6_001": {
        "grade": "Class 6",
        "topic": "Decimals",
        "question": {
            "en": "What is 2.5 + 1.5?",
            "hi": "2.5 + 1.5 कितना होता है?",
            "mr": "2.5 + 1.5 किती होतात?"
        },
        "answer": "4",
        "hint": {
            "en": "Add the decimal numbers carefully.",
            "hi": "दशमलव संख्याओं को ध्यान से जोड़ें।",
            "mr": "दशांश संख्यांची काळजीपूर्वक बेरीज करा."
        }
    },

    "class7_001": {
        "grade": "Class 7",
        "topic": "Algebra",
        "question": {
            "en": "If x + 5 = 12, what is x?",
            "hi": "यदि x + 5 = 12, तो x कितना है?",
            "mr": "जर x + 5 = 12 असेल, तर x किती आहे?"
        },
        "answer": "7",
        "hint": {
            "en": "Subtract 5 from both sides of the equation.",
            "hi": "समीकरण के दोनों पक्षों से 5 घटाएँ।",
            "mr": "समीकरणाच्या दोन्ही बाजूंनी 5 वजा करा."
        }
    }
}


def get_question(question_id: str, language: str = "en"):
    question = QUESTIONS.get(question_id)

    if question is None:
        return None

    if language not in SUPPORTED_LANGUAGES:
        language = "en"

    return {
        "id": question_id,
        "grade": question["grade"],
        "topic": question["topic"],
        "question": question["question"][language]
    }


def check_answer(question_id: str, answer: str, language: str = "en"):
    question = QUESTIONS.get(question_id)

    if question is None:
        return None

    if language not in SUPPORTED_LANGUAGES:
        language = "en"

    is_correct = str(answer).strip() == question["answer"]

    feedback = {
        "en": {
            "correct": "Correct! Well done!",
            "incorrect": "Not quite. Let's try again!"
        },
        "hi": {
            "correct": "सही जवाब! बहुत अच्छा!",
            "incorrect": "अभी सही नहीं है। फिर कोशिश करें!"
        },
        "mr": {
            "correct": "बरोबर! खूप छान!",
            "incorrect": "अजून बरोबर नाही. पुन्हा प्रयत्न कर!"
        }
    }

    return {
        "correct": is_correct,
        "feedback": feedback[language][
            "correct" if is_correct else "incorrect"
        ],
        "hint": None if is_correct else question["hint"][language]
    }
