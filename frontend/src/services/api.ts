
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

// SHARED TYPES

export type Language = "en" | "hi" | "mr";

export interface MathQuestion {
  id: string;
  grade: string;
  topic: string;
  question: string;
}

export interface MathResult {
  correct: boolean;
  feedback: string;
  hint?: string | null;
  explanation?: string;
}

export interface LearningSession {
  session_id: string;
  grade: string;
  language: Language;
}

export interface TopicProgress {
  level: number;
  level_name: string;
  mastery: number;
  attempts: number;
  accuracy: number;
}

export interface LearningProgress {
  grade: string;
  overall_level: number;
  overall_level_name: string;
  overall_mastery: number;
  topics: Record<string, TopicProgress>;
}

export interface LearningQuestion {
  question_id: string;
  grade: string;
  topic: string;
  topic_key: string;
  difficulty: number;
  difficulty_name: string;
  question: string;
  hint_available: boolean;
  progress: LearningProgress;
}

export interface LearningAnswerResult {
  correct: boolean;
  feedback: string;
  attempt_number: number;
  topic_mastery: number;
  topic_level: number;
  overall_progress: LearningProgress;
  can_continue: boolean;
  hint?: string | null;
  explanation?: string;
}

export interface LearningSummary {
  session: LearningSession;
  progress: LearningProgress;
  message?: string;
}

// HTTP REQUEST HANDLER

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Cannot connect to MATHORA. Make sure the backend server is running."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      data?.detail ||
      data?.message ||
      `Request failed with status ${response.status}.`;

    throw new Error(
      typeof detail === "string"
        ? detail
        : "Something went wrong. Please try again."
    );
  }

  return data as T;
}

// EXISTING MATH API

export async function getMathQuestion(
  questionId: string,
  language: string
): Promise<MathQuestion> {
  return apiRequest<MathQuestion>(
    `/math/question/${encodeURIComponent(questionId)}?language=${encodeURIComponent(language)}`
  );
}

export async function checkMathAnswer(
  questionId: string,
  answer: string,
  language: string
): Promise<MathResult> {
  return apiRequest<MathResult>("/math/tutor", {
    method: "POST",
    body: JSON.stringify({
      question_id: questionId,
      answer,
      language,
    }),
  });
}

// LEARNING SESSION

export async function createLearningSession(
  grade: string,
  language: Language,
  sessionId?: string
): Promise<LearningSession> {
  const data = await apiRequest<any>("/learning/session", {
    method: "POST",
    body: JSON.stringify({
      grade,
      language,
      ...(sessionId ? { session_id: sessionId } : {}),
    }),
  });

  return data.session ?? data;
}

// GET NEXT ADAPTIVE QUESTION

export async function getNextLearningQuestion(
  sessionId: string
): Promise<LearningQuestion> {
  const params = new URLSearchParams({
    session_id: sessionId,
  });

  const data = await apiRequest<LearningQuestion>(
    `/learning/next?${params.toString()}`
  );

  // Backend returns the complete question object directly.
  // Do not return data.question: that field is only the question text.
  if (
    !data ||
    typeof data !== "object" ||
    typeof data.question_id !== "string" ||
    typeof data.question !== "string"
  ) {
    throw new Error("The server returned an invalid learning question.");
  }

  return data;
}

// REQUEST A LEARNING HINT

export async function requestLearningHint(
  sessionId: string,
  questionId: string
): Promise<string> {
  const data = await apiRequest<any>("/learning/hint", {
    method: "POST",
    body: JSON.stringify({
      session_id: sessionId,
      question_id: questionId,
    }),
  });

  const hint = data.hint ?? data.data?.hint;

  if (typeof hint !== "string") {
    throw new Error("The learning hint could not be loaded.");
  }

  return hint;
}

// SUBMIT ANSWER

export async function submitLearningAnswer(
  sessionId: string,
  questionId: string,
  answer: string,
  elapsedMs: number
): Promise<LearningAnswerResult> {
  const data = await apiRequest<any>("/learning/answer", {
    method: "POST",
    body: JSON.stringify({
      session_id: sessionId,
      question_id: questionId,
      answer,
      elapsed_ms: Math.max(0, Math.min(elapsedMs, 3600000)),
    }),
  });

  return data.result ?? data;
}

// GET TOPIC AND OVERALL PROGRESS

export async function getLearningProgress(
  sessionId: string
): Promise<LearningProgress> {
  const params = new URLSearchParams({
    session_id: sessionId,
  });

  const data = await apiRequest<any>(
    `/learning/progress?${params.toString()}`
  );

  return data.progress ?? data;
}

// GET COMPLETE LEARNING SUMMARY

export async function getLearningSummary(
  sessionId: string
): Promise<LearningSummary> {
  const params = new URLSearchParams({
    session_id: sessionId,
  });

  return apiRequest<LearningSummary>(
    `/learning/summary?${params.toString()}`
  );
}
