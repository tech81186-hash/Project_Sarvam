import { useEffect, useRef, useState } from "react";
import {
  chatWithAITutor,
  speakAITutorResponse,
  transcribeAITutorAudio,
  createLearningSession,
  getNextLearningQuestion,
  submitLearningAnswer,
  type AITutorChatMessage,
  type LearningQuestion,
  type LearningAnswerResult,
} from "../services/api";
import { getLearnerProfile } from "../services/learnerProfile";
import "../App.css";

type OwlState = "idle" | "listening" | "thinking" | "speaking";

interface TutorMessage extends AITutorChatMessage {
  id: number;
}


function MathoraOwlCharacter() {
  return (
    <svg
      className="mathora-owl-svg"
      viewBox="0 0 220 220"
      role="presentation"
      aria-hidden="true"
    >
      <ellipse className="owl-ground-shadow" cx="110" cy="196" rx="65" ry="10" />

      {/* Body */}
      <path
        className="owl-body"
        d="M48 105 C48 58 75 35 110 35 C145 35 172 58 172 105
           L177 157 C177 185 148 199 110 199
           C72 199 43 185 43 157 Z"
      />

      {/* Ear tufts */}
      <path className="owl-tuft" d="M57 72 L42 28 L88 51 Z" />
      <path className="owl-tuft" d="M163 72 L178 28 L132 51 Z" />

      {/* Face */}
      <ellipse className="owl-face" cx="110" cy="105" rx="65" ry="62" />

      {/* Wings */}
      <path
        className="owl-wing owl-wing-left"
        d="M49 112 C22 108 19 145 38 166 C52 179 65 157 62 133 Z"
      />
      <path
        className="owl-wing owl-wing-right"
        d="M171 112 C198 108 201 145 182 166 C168 179 155 157 158 133 Z"
      />

      {/* Eye surrounds */}
      <ellipse className="owl-eye-ring" cx="82" cy="103" rx="27" ry="29" />
      <ellipse className="owl-eye-ring" cx="138" cy="103" rx="27" ry="29" />

      {/* Eyes */}
      <g className="owl-eye owl-eye-left">
        <ellipse className="owl-eye-white" cx="82" cy="103" rx="19" ry="21" />
        <circle className="owl-pupil" cx="86" cy="104" r="10" />
        <circle className="owl-eye-glint" cx="90" cy="98" r="4" />
      </g>
      <g className="owl-eye owl-eye-right">
        <ellipse className="owl-eye-white" cx="138" cy="103" rx="19" ry="21" />
        <circle className="owl-pupil" cx="142" cy="104" r="10" />
        <circle className="owl-eye-glint" cx="146" cy="98" r="4" />
      </g>

      {/* Beak: moves while audio is playing */}
      <path
        className="owl-beak"
        d="M99 126 L121 126 L110 143 Z"
      />

      {/* Belly */}
      <ellipse className="owl-belly" cx="110" cy="164" rx="43" ry="29" />
      <path className="owl-foot" d="M82 188 L73 201 L96 201 L101 190 Z" />
      <path className="owl-foot" d="M119 190 L124 201 L147 201 L138 188 Z" />
    </svg>
  );
}

function AITutor() {
  const [profile] = useState(() => getLearnerProfile());
  const [messages, setMessages] = useState<TutorMessage[]>(() => [
    {
      id: 1,
      role: "assistant",
      content:
        profile.age <= 3
          ? "Hello, parent! I am Mathora Owl. I can help you introduce early number concepts through simple, playful activities. What would you like to explore together?"
          : "Hello! I am Mathora Owl, your maths learning companion. Ask me any maths question, and we will work through it together!",
    },
  ]);

  const [input, setInput] = useState("");
  const [owlState, setOwlState] = useState<OwlState>("idle");
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<number | null>(
    null
  );
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [practiceQuestion, setPracticeQuestion] =
    useState<LearningQuestion | null>(null);
  const [practiceResult, setPracticeResult] =
    useState<LearningAnswerResult | null>(null);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const questionStartedAt = useRef(Date.now());

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const speechRequestIdRef = useRef(0);
  const nextMessageId = useRef(2);

  useEffect(() => {
    return () => {
      speechRequestIdRef.current += 1;

      if (recordingTimerRef.current !== null) {
        window.clearTimeout(recordingTimerRef.current);
      }

      recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
      streamRef.current?.getTracks().forEach((track) => track.stop());

      audioRef.current?.pause();

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);  useEffect(() => {
    if (profile.age <= 3) return;

    let cancelled = false;

    async function initialisePractice() {
      setPracticeLoading(true);

      try {
        const storageKey =
          `mathora_session_${profile.grade}_${profile.language}_age_${profile.age}`;

        const savedSessionId =
          localStorage.getItem(storageKey) || undefined;

        const session = await createLearningSession(
          profile.grade,
          profile.language,
          savedSessionId,
          profile.age
        );

        if (cancelled) return;

        localStorage.setItem(storageKey, session.session_id);
        setSessionId(session.session_id);

        const question = await getNextLearningQuestion(
          session.session_id
        );

        if (cancelled) return;

        setPracticeQuestion(question);
        questionStartedAt.current = Date.now();

        addMessage(
          "assistant",
          `Let's practise ${question.topic}!\n\n${question.question}`
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not start maths practice."
          );
        }
      } finally {
        if (!cancelled) {
          setPracticeLoading(false);
        }
      }
    }

    void initialisePractice();

    return () => {
      cancelled = true;
    };
  }, [profile]);

  function addMessage(
    role: AITutorChatMessage["role"],
    content: string
  ): TutorMessage {
    const message: TutorMessage = {
      id: nextMessageId.current++,
      role,
      content,
    };

    setMessages((previous) => [...previous, message]);
    return message;
  }

  async function sendMessage(messageText = input) {
    const message = messageText.trim();

    if (!message || isSending) return;

    setError("");
    setInput("");
    setIsSending(true);
    setOwlState("thinking");

    const previousHistory = messages
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));

    addMessage("user", message);
    // Numerical answers to the active practice question
    // must go through the deterministic learning engine.
    if (
      practiceQuestion &&
      /^-?\d+(?:\.\d+)?$/.test(message) &&
      !practiceResult?.correct
    ) {
      try {
        await submitPractice(message);
      } finally {
        setIsSending(false);
        setOwlState("idle");
      }
      return;
    }

    try {
      const response = await chatWithAITutor({
        message,
        age: profile.age,
        grade: profile.grade,
        language: profile.language,
        history: previousHistory,
      });

      if (!response.answer?.trim()) {
        throw new Error("The tutor returned an empty response. Please try again.");
      }

      addMessage("assistant", response.answer.trim());
      setOwlState("idle");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The tutor could not respond. Please try again."
      );
      setOwlState("idle");
    } finally {
      setIsSending(false);
    }
  }

  async function submitPractice(answerText: string) {
    if (
      !sessionId ||
      !practiceQuestion ||
      !answerText.trim() ||
      practiceLoading ||
      practiceResult?.correct
    ) {
      return;
    }

    setPracticeLoading(true);
    setError("");

    try {
      const result = await submitLearningAnswer(
        sessionId,
        practiceQuestion.question_id,
        answerText.trim(),
        Math.max(0, Date.now() - questionStartedAt.current)
      );

      setPracticeResult(result);

      const explanation = result.explanation?.trim();

      const feedback = result.correct
        ? [
            "Well done! You got the correct answer!",
            result.feedback,
            explanation ? `Here is why: ${explanation}` : "",
          ]
        : [
            "Good try! Don't give up.",
            result.feedback,
            explanation ? `Let's understand the logic: ${explanation}` : "",
            "Try answering this question again.",
          ];

      addMessage(
        "assistant",
        feedback.filter(Boolean).join("\n\n")
      );

      if (result.correct && result.can_continue) {
        const next = await getNextLearningQuestion(sessionId);

        setPracticeQuestion(next);
        setPracticeResult(null);
        questionStartedAt.current = Date.now();

        addMessage(
          "assistant",
          `Here is your next maths challenge:\n\n${next.question}`
        );
      } else if (result.correct) {
        addMessage(
          "assistant",
          "Excellent work! You have completed the available questions in this practice session."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not check your answer. Please try again."
      );
    } finally {
      setPracticeLoading(false);
    }
  }
  async function startRecording() {
    setError("");

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError("Voice recording is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;
      chunksRef.current = [];

      const supportedTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ];

      const mimeType = supportedTypes.find((type) =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        if (recordingTimerRef.current !== null) {
          window.clearTimeout(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsRecording(false);
        setOwlState("thinking");

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        chunksRef.current = [];

        if (!blob.size) {
          setError("No audio was recorded. Please try again.");
          setOwlState("idle");
          return;
        }

        if (blob.size > 8 * 1024 * 1024) {
          setError("This recording is too large. Please record a shorter question.");
          setOwlState("idle");
          return;
        }

        setIsTranscribing(true);

        try {
          const result = await transcribeAITutorAudio(blob);

          if (!result.transcript?.trim()) {
            throw new Error("I couldn't recognise that question. Please try again.");
          }

          // The learner can review and edit the transcript before sending.
          setInput(result.transcript.trim());
          setError("");
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Voice transcription failed. Please try again."
          );
        } finally {
          setIsTranscribing(false);
          setOwlState("idle");
        }
      };

      recorder.start();
      setIsRecording(true);
      setOwlState("listening");

      // Client-side recording limit: 30 seconds.
      recordingTimerRef.current = window.setTimeout(() => {
        if (recorder.state === "recording") {
          recorder.stop();
        }
      }, 30_000);
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setIsRecording(false);
      setOwlState("idle");
      setError(
        "Microphone access was unavailable. Allow microphone permission and try again."
      );
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;

    if (recorder && recorder.state === "recording") {
      recorder.stop();
    }
  }

  async function playMessage(message: TutorMessage) {
    if (message.role !== "assistant" || speakingMessageId === message.id) {
      return;
    }

    const requestId = ++speechRequestIdRef.current;

    setError("");

    const previousAudio = audioRef.current;

    if (previousAudio) {
      previousAudio.pause();
      previousAudio.removeAttribute("src");
      previousAudio.load();
    }

    releaseAudioUrl();
    setOwlState("thinking");

    try {
      const response = await speakAITutorResponse(
        message.content,
        profile.language
      );

      if (requestId !== speechRequestIdRef.current) {
        return;
      }

      const binary = window.atob(response.audio);
      const bytes = new Uint8Array(binary.length);

      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }

      const audioBlob = new Blob([bytes], { type: "audio/mpeg" });
      const audioUrl = URL.createObjectURL(audioBlob);

      audioUrlRef.current = audioUrl;

      const audio = audioRef.current;

      if (!audio) {
        throw new Error("Audio playback is unavailable.");
      }

      audio.src = audioUrl;
      setSpeakingMessageId(message.id);
      await audio.play();
    } catch (err) {
      if (requestId !== speechRequestIdRef.current) {
        return;
      }

      const failedAudio = audioRef.current;

      if (failedAudio) {
        failedAudio.pause();
        failedAudio.removeAttribute("src");
        failedAudio.load();
      }

      releaseAudioUrl();
      setSpeakingMessageId(null);
      setOwlState("idle");
      setError(
        err instanceof Error
          ? err.message
          : "Could not play the tutor's voice. Please try again."
      );
    }
  }

  function releaseAudioUrl() {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }

  function handleAudioEnded() {
    const audio = audioRef.current;

    if (
      !audio ||
      !audio.ended ||
      !audioUrlRef.current ||
      audio.currentSrc !== audioUrlRef.current
    ) {
      return;
    }

    setSpeakingMessageId(null);
    setOwlState("idle");
    releaseAudioUrl();
  }

  function handleAudioError() {
    const audio = audioRef.current;

    if (
      !audio?.error ||
      !audioUrlRef.current ||
      audio.currentSrc !== audioUrlRef.current
    ) {
      return;
    }

    setSpeakingMessageId(null);
    setOwlState("idle");
    releaseAudioUrl();
    setError("Audio playback failed. Please try again.");
  }

  const owlStatus = {
    idle: "Ready to learn",
    listening: "Listening to you...",
    thinking: "Thinking...",
    speaking: "Speaking...",
  }[owlState];

  return (
    <main className="product-page ai-tutor-page">
      <section className="product-page-hero ai-tutor-hero">
        <span className="home-eyebrow">MATHORA � AI MATH COMPANION</span>

        <h1>
          Meet your maths buddy,
          <span> Mathora Owl.</span>
        </h1>

        <p>
          Ask a question, explore an idea, and understand maths one step at a
          time. Your owl is ready to help.
        </p>
      </section>

      <section className="mathora-tutor-shell">
        <aside className="mathora-owl-panel">
          <div
            className={`mathora-owl mathora-owl-${owlState}`}
            role="img"
            aria-label={`Mathora owl: ${owlStatus}`}
          >
            <MathoraOwlCharacter />
          </div>

          <h2>Mathora Owl</h2>
          <p className="mathora-owl-status" aria-live="polite">
            {owlStatus}
          </p>

          <div className="mathora-profile-summary">
            <span>
              {profile.age <= 3 ? "Parent-guided mode" : `Age ${profile.age}`}
            </span>
            <span>{profile.grade}</span>
          </div>

          <p className="mathora-owl-tip">
            {profile.age <= 3
              ? "Explore early number ideas together with your child."
              : "There are no silly questions. Keep asking and learning!"}
          </p>
        </aside>

        <section className="mathora-chat-panel" aria-label="Chat with Mathora Owl">
          <header className="mathora-chat-header">
            <div>
              <h2>Ask your maths question</h2>
              <p>
                {profile.age <= 3
                  ? "A space for parents and caregivers."
                  : "Type a question or use your voice."}
              </p>
            </div>
            <span className="mathora-online-indicator">Tutor ready</span>
          </header>

          <div className="mathora-chat-messages" aria-live="polite">
            {messages.map((message) => (
              <article
                key={message.id}
                className={`mathora-message mathora-message-${message.role}`}
              >
                <span className="mathora-message-avatar">
                  {message.role === "assistant" ? String.fromCodePoint(0x1F989) : String.fromCodePoint(0x1F642)}
                </span>

                <div className="mathora-message-content">
                  <span className="mathora-message-author">
                    {message.role === "assistant" ? "Mathora Owl" : "You"}
                  </span>
                  <p>{message.content}</p>

                  {message.role === "assistant" && (
                    <button
                      type="button"
                      className="mathora-listen-button"
                      onClick={() => void playMessage(message)}
                      disabled={isSending || isTranscribing || isRecording}
                    >
                      {speakingMessageId === message.id
                        ? "Playing..."
                        : "Listen"}
                    </button>
                  )}
                </div>
              </article>
            ))}

            {isSending && (
              <div className="mathora-thinking" role="status">
                <span>{String.fromCodePoint(0x1F989)}</span> Owl is thinking
                <span className="mathora-thinking-dots">...</span>
              </div>
            )}
          </div>

          {error && (
            <p className="mathora-error" role="alert">
              {error}
            </p>
          )}

          <form
            className="mathora-chat-composer"
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage();
            }}
          >
            <label className="mathora-input-label" htmlFor="mathora-question">
              Your question
            </label>

            <textarea
              id="mathora-question"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={
                profile.age <= 3
                  ? "Ask about playful number activities..."
                  : "For example: Why is 1/2 bigger than 1/4?"
              }
              maxLength={1000}
              rows={2}
              disabled={isSending || isTranscribing || isRecording}
            />

            <div className="mathora-composer-actions">
              <button
                type="button"
                className={`mathora-mic-button ${isRecording ? "is-recording" : ""}`}
                onClick={isRecording ? stopRecording : () => void startRecording()}
                disabled={isSending || isTranscribing}
                aria-label={isRecording ? "Stop recording" : "Record a voice question"}
              >
                {isRecording ? "Stop recording" : "Ask by voice"}
              </button>

              <button
                type="submit"
                className="mathora-send-button"
                disabled={!input.trim() || isSending || isTranscribing || isRecording}
              >
                {isTranscribing
                  ? "Transcribing..."
                  : isSending
                    ? "Thinking..."
                    : "Send question"}
              </button>
            </div>

            <p className="mathora-composer-hint">
              {isRecording
                ? "Recording is limited to 30 seconds. Press Stop when finished."
                : isTranscribing
                  ? "Converting your voice into text..."
                  : "You can edit a voice transcript before sending it."}
            </p>
          </form>
        </section>
      </section>

      <audio
        ref={audioRef}
        onPlay={() => setOwlState("speaking")}
        onEnded={handleAudioEnded}
        onError={handleAudioError}
        hidden
      />
    </main>
  );
}

export default AITutor;
