
import { useRef, useState } from "react";
import "./App.css";

import {
  createLearningSession,
  getNextLearningQuestion,
  requestLearningHint,
  submitLearningAnswer,
  type Language,
  type LearningAnswerResult,
  type LearningProgress,
  type LearningQuestion,
} from "./services/api";

const GRADES = [
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
];

const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
};

const VOICE_LANGUAGES: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

const UI_TEXT = {
  en: {
    welcome: "Welcome, Little Explorer!",
    subtitle: "Let's make mathematics an adventure.",
    chooseLanguage: "Choose your language",
    chooseGrade: "Which class are you in?",
    start: "Start Learning",
    dashboard: "Your Learning Journey",
    overallMastery: "Overall Mastery",
    level: "Learning Level",
    topicProgress: "Your Topic Progress",
    practice: "Let's Practice!",
    question: "Solve this problem",
    answerPlaceholder: "Type your answer here",
    check: "Check Answer",
    hint: "Need a Hint?",
    hideHint: "Hide Hint",
    next: "Next Question",
    back: "Back to Home",
    speak: "Listen",
    correct: "Amazing work! You got it right!",
    incorrect: "Good try! Let's understand and try again.",
    loading: "Preparing your learning adventure...",
    error: "Something went wrong.",
    attempts: "Questions answered",
    accuracy: "Accuracy",
    topic: "Topic",
    difficulty: "Difficulty",
    tryAgain: "Try Again",
    hintTitle: "Here's a little hint",
    owlGreeting: "Hello! I'm your MATHORA learning buddy.",
    progressEmpty: "Solve questions to build your progress!",
    footer: "Learn. Explore. Understand.",
  },
  hi: {
    welcome: "स्वागत है, नन्हे खोजकर्ता!",
    subtitle: "आइए गणित को मज़ेदार बनाएं।",
    chooseLanguage: "अपनी भाषा चुनें",
    chooseGrade: "आप किस कक्षा में पढ़ते हैं?",
    start: "सीखना शुरू करें",
    dashboard: "आपकी सीखने की यात्रा",
    overallMastery: "कुल प्रगति",
    level: "सीखने का स्तर",
    topicProgress: "विषय के अनुसार प्रगति",
    practice: "आइए अभ्यास करें!",
    question: "इस सवाल को हल करें",
    answerPlaceholder: "अपना जवाब यहाँ लिखें",
    check: "जवाब जाँचें",
    hint: "संकेत चाहिए?",
    hideHint: "संकेत छिपाएँ",
    next: "अगला सवाल",
    back: "मुख्य पृष्ठ पर जाएँ",
    speak: "सुनें",
    correct: "शानदार! आपका जवाब सही है!",
    incorrect: "अच्छी कोशिश! समझकर फिर प्रयास करें।",
    loading: "आपकी सीखने की यात्रा तैयार हो रही है...",
    error: "कुछ गलत हुआ।",
    attempts: "हल किए गए सवाल",
    accuracy: "सटीकता",
    topic: "विषय",
    difficulty: "कठिनाई",
    tryAgain: "फिर कोशिश करें",
    hintTitle: "यह रहा एक छोटा सा संकेत",
    owlGreeting: "नमस्ते! मैं आपका MATHORA साथी हूँ।",
    progressEmpty: "अपनी प्रगति बढ़ाने के लिए सवाल हल करें!",
    footer: "सीखें। खोजें। समझें।",
  },
  mr: {
    welcome: "स्वागत आहे, छोट्या संशोधका!",
    subtitle: "चला गणित मजेदार बनवूया.",
    chooseLanguage: "तुमची भाषा निवडा",
    chooseGrade: "तुम्ही कोणत्या वर्गात आहात?",
    start: "शिकायला सुरुवात करा",
    dashboard: "तुमचा शिकण्याचा प्रवास",
    overallMastery: "एकूण प्रगती",
    level: "शिकण्याची पातळी",
    topicProgress: "विषयानुसार प्रगती",
    practice: "चला सराव करूया!",
    question: "हे उदाहरण सोडवा",
    answerPlaceholder: "तुमचे उत्तर येथे लिहा",
    check: "उत्तर तपासा",
    hint: "सूचना हवी आहे?",
    hideHint: "सूचना लपवा",
    next: "पुढील प्रश्न",
    back: "मुख्य पृष्ठावर जा",
    speak: "ऐका",
    correct: "छान! तुमचे उत्तर बरोबर आहे!",
    incorrect: "छान प्रयत्न! समजून घेऊन पुन्हा प्रयत्न करा.",
    loading: "तुमचा शिकण्याचा प्रवास तयार होत आहे...",
    error: "काहीतरी चुकले.",
    attempts: "सोडवलेले प्रश्न",
    accuracy: "अचूकता",
    topic: "विषय",
    difficulty: "कठीणपणा",
    tryAgain: "पुन्हा प्रयत्न करा",
    hintTitle: "ही घ्या एक छोटी सूचना",
    owlGreeting: "नमस्कार! मी तुमचा MATHORA मित्र आहे.",
    progressEmpty: "प्रगती वाढवण्यासाठी प्रश्न सोडवा!",
    footer: "शिका. शोधा. समजून घ्या.",
  },
};

function getSessionStorageKey(grade: string, language: Language) {
  return `mathora_session_${grade}_${language}`;
}

function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [grade, setGrade] = useState("Class 4");

  const [started, setStarted] = useState(false);
  const [sessionId, setSessionId] = useState("");

  const [question, setQuestion] = useState<LearningQuestion | null>(null);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<LearningAnswerResult | null>(null);

  const [hint, setHint] = useState("");
  const [hintVisible, setHintVisible] = useState(false);

  const [loading, setLoading] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [error, setError] = useState("");

  const questionStartedAt = useRef<number>(Date.now());

  const t = UI_TEXT[language];

  async function loadNextQuestion(activeSessionId: string) {
    setLoading(true);
    setError("");

    try {
      const next = await getNextLearningQuestion(activeSessionId);

      setQuestion(next);
      setProgress(next.progress);
      setAnswer("");
      setResult(null);
      setHint("");
      setHintVisible(false);
      questionStartedAt.current = Date.now();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.error
      );
    } finally {
      setLoading(false);
    }
  }

  async function startLearning() {
    setLoading(true);
    setError("");

    try {
      const storageKey = getSessionStorageKey(grade, language);
      const savedSessionId = localStorage.getItem(storageKey) || undefined;

      const session = await createLearningSession(
        grade,
        language,
        savedSessionId
      );

      localStorage.setItem(storageKey, session.session_id);

      setSessionId(session.session_id);
      setStarted(true);

      await loadNextQuestion(session.session_id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.error
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitAnswer() {
    if (!question || !sessionId || !answer.trim() || result?.correct) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const elapsedMs = Math.max(
        0,
        Date.now() - questionStartedAt.current
      );

      const response = await submitLearningAnswer(
        sessionId,
        question.question_id,
        answer.trim(),
        elapsedMs
      );

      setResult(response);
      setProgress(response.overall_progress);

      if (!response.correct) {
        // The learner can retry this same question.
        // The backend records each attempt separately.
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.error
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleHint() {
    if (!question || !sessionId) return;

    if (hintVisible) {
      setHintVisible(false);
      return;
    }

    if (hint) {
      setHintVisible(true);
      return;
    }

    setHintLoading(true);
    setError("");

    try {
      const returnedHint = await requestLearningHint(
        sessionId,
        question.question_id
      );

      setHint(returnedHint);
      setHintVisible(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.error
      );
    } finally {
      setHintLoading(false);
    }
  }

  function speakQuestion() {
    if (!question || !("speechSynthesis" in window)) {
      setError("Speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      question.question
    );

    utterance.lang = VOICE_LANGUAGES[language];
    utterance.rate = 0.85;

    window.speechSynthesis.speak(utterance);
  }

  function goHome() {
    window.speechSynthesis?.cancel();

    setStarted(false);
    setSessionId("");
    setQuestion(null);
    setAnswer("");
    setResult(null);
    setProgress(null);
    setHint("");
    setHintVisible(false);
    setError("");
  }

  const topicEntries = progress
    ? Object.entries(progress.topics)
    : [];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img
            src="/images/mathora-logo.svg"
            alt="MATHORA logo"
            className="brand-logo"
          />
        </div>

        <div className="topbar-actions">
          <label className="language-label" htmlFor="header-language">
            Language
          </label>

          <select
            id="header-language"
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as Language)
            }
            disabled={started}
            className="language-select"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="mr">मराठी</option>
          </select>
        </div>
      </header>

      <main className="main-content">
        {!started ? (
          <section className="welcome-section">
            <div className="welcome-card">
              <div className="welcome-mascot">
                <img
                  src="/images/mathora-owl.svg"
                  alt="MATHORA friendly owl"
                  className="owl-image"
                />
              </div>

              <div className="welcome-content">
                <span className="eyebrow">
                  LEARN • EXPLORE • UNDERSTAND
                </span>

                <h1>{t.welcome}</h1>
                <p className="welcome-subtitle">{t.subtitle}</p>
                <p className="owl-greeting">{t.owlGreeting}</p>
              </div>
            </div>

            <div className="setup-card">
              <div className="setup-heading">
                <h2>{t.chooseLanguage}</h2>
                <p>Choose the language you feel comfortable learning in.</p>
              </div>

              <div className="language-options">
                {(Object.keys(LANGUAGE_NAMES) as Language[]).map(
                  (item) => (
                    <button
                      key={item}
                      type="button"
                      className={`choice-button ${
                        language === item ? "selected" : ""
                      }`}
                      onClick={() => setLanguage(item)}
                    >
                      {LANGUAGE_NAMES[item]}
                    </button>
                  )
                )}
              </div>

              <div className="setup-heading grade-heading">
                <h2>{t.chooseGrade}</h2>
                <p>We'll adjust practice questions to your class.</p>
              </div>

              <div className="grade-options">
                {GRADES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`grade-button ${
                      grade === item ? "selected" : ""
                    }`}
                    onClick={() => setGrade(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {error && (
                <div className="error-message" role="alert">
                  {error}
                </div>
              )}

              <button
                type="button"
                className="primary-button start-button"
                onClick={startLearning}
                disabled={loading}
              >
                {loading ? t.loading : t.start}
                {!loading && <span aria-hidden="true"> →</span>}
              </button>
            </div>
          </section>
        ) : (
          <section className="learning-section">
            <div className="learning-heading">
              <div>
                <span className="eyebrow">MATHORA LEARNING SPACE</span>
                <h1>{t.dashboard}</h1>
                <p>
                  {grade} · {LANGUAGE_NAMES[language]}
                </p>
              </div>

              <button
                type="button"
                className="secondary-button"
                onClick={goHome}
              >
                {t.back}
              </button>
            </div>

            {progress && (
              <div className="progress-dashboard">
                <div className="mastery-card">
                  <span className="progress-label">
                    {t.overallMastery}
                  </span>

                  <strong className="mastery-value">
                    {progress.overall_mastery}%
                  </strong>

                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label={t.overallMastery}
                    aria-valuenow={progress.overall_mastery}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="progress-fill"
                      style={{
                        width: `${progress.overall_mastery}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="level-card">
                  <span className="progress-label">{t.level}</span>
                  <strong>{progress.overall_level_name}</strong>
                  <span className="level-number">
                    Level {progress.overall_level} / 5
                  </span>
                </div>
              </div>
            )}

            <div className="learning-layout">
              <section className="practice-card">
                <div className="practice-card-heading">
                  <div>
                    <span className="eyebrow">{t.practice}</span>
                    <h2>{t.question}</h2>
                  </div>

                  <button
                    type="button"
                    className="icon-button"
                    onClick={speakQuestion}
                    aria-label={t.speak}
                    title={t.speak}
                  >
                    <span aria-hidden="true">🔊</span>
                    <span>{t.speak}</span>
                  </button>
                </div>

                {loading && (
                  <div className="loading-message" role="status">
                    {t.loading}
                  </div>
                )}

                {question && !loading && (
                  <>
                    <div className="question-metadata">
                      <span>{t.topic}: {question.topic}</span>
                      <span>
                        {t.difficulty}: {question.difficulty_name}
                      </span>
                    </div>

                    <div className="question-box">
                      <p>{question.question}</p>
                    </div>

                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleSubmitAnswer();
                      }}
                    >
                      <label
                        htmlFor="student-answer"
                        className="answer-label"
                      >
                        {t.answerPlaceholder}
                      </label>

                      <input
                        id="student-answer"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={answer}
                        onChange={(event) =>
                          setAnswer(event.target.value)
                        }
                        placeholder={t.answerPlaceholder}
                        className="answer-input"
                        disabled={loading || result?.correct === true}
                      />

                      {!result?.correct && (
                        <button
                          type="submit"
                          className="primary-button check-button"
                          disabled={loading || !answer.trim()}
                        >
                          {loading ? "..." : t.check}
                        </button>
                      )}
                    </form>

                    <button
                      type="button"
                      className="hint-button"
                      onClick={handleHint}
                      disabled={hintLoading || result?.correct === true}
                    >
                      {hintLoading
                        ? "..."
                        : hintVisible
                          ? t.hideHint
                          : t.hint}
                    </button>

                    {hintVisible && hint && (
                      <div className="hint-box">
                        <strong>{t.hintTitle}</strong>
                        <p>{hint}</p>
                      </div>
                    )}

                    {result && (
                      <div
                        className={`result-box ${
                          result.correct ? "correct-result" : "incorrect-result"
                        }`}
                        role="status"
                      >
                        <strong>
                          {result.correct ? "🎉 " : "💡 "}
                          {result.feedback}
                        </strong>

                        {result.explanation && (
                          <p>{result.explanation}</p>
                        )}

                        {result.hint && !result.correct && (
                          <p>{result.hint}</p>
                        )}

                        {result.correct ? (
                          <button
                            type="button"
                            className="primary-button next-button"
                            onClick={() => loadNextQuestion(sessionId)}
                            disabled={loading}
                          >
                            {t.next} →
                          </button>
                        ) : (
                          <p className="retry-message">
                            {t.tryAgain}
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}

                {error && (
                  <div className="error-message" role="alert">
                    {error}
                  </div>
                )}
              </section>

              <aside className="owl-panel">
                <img
                  src="/images/mathora-owl.svg"
                  alt="Your MATHORA learning companion"
                  className="owl-panel-image"
                />

                <h3>MATHORA</h3>
                <p>{t.owlGreeting}</p>

                {result?.correct && (
                  <p className="owl-message">
                    ⭐ {t.correct}
                  </p>
                )}

                {result && !result.correct && (
                  <p className="owl-message">
                    💙 {t.incorrect}
                  </p>
                )}
              </aside>
            </div>

            {progress && (
              <section className="topic-progress-section">
                <div className="section-heading">
                  <h2>{t.topicProgress}</h2>
                  <p>{t.progressEmpty}</p>
                </div>

                <div className="topic-grid">
                  {topicEntries.map(([topic, details]) => (
                    <article className="topic-card" key={topic}>
                      <div className="topic-card-top">
                        <strong>{topic}</strong>
                        <span>{details.mastery}%</span>
                      </div>

                      <div
                        className="progress-track topic-track"
                        role="progressbar"
                        aria-label={`${topic} mastery`}
                        aria-valuenow={details.mastery}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="progress-fill"
                          style={{
                            width: `${details.mastery}%`,
                          }}
                        />
                      </div>

                      <div className="topic-card-bottom">
                        <span>{details.level_name}</span>
                        <span>
                          {t.attempts}: {details.attempts}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p>MATHORA · {t.footer}</p>
      </footer>
    </div>
  );
}

export default App;
