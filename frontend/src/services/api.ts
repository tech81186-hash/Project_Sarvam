
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

// -----------------------------
// SHARED TYPES
// -----------------------------

export const SUPPORTED_LANGUAGES = [
  "en",
  "hi",
  "bn",
  "gu",
  "kn",
  "ml",
  "mr",
  "od",
  "pa",
  "ta",
  "te",
] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  bn: "বাংলা",
  gu: "ગુજરાતી",
  kn: "ಕನ್ನಡ",
  ml: "മലയാളം",
  mr: "मराठी",
  od: "ଓଡ଼ିଆ",
  pa: "ਪੰਜਾਬੀ",
  ta: "தமிழ்",
  te: "తెలుగు",
};

export type Age = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export interface AgeProfile {
  age: number;
  age_group: string;
  max_difficulty: number;
  independent_learning_enabled: boolean;
  parent_guided: boolean;
}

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
  language_name?: string;
  age: number;
  age_group?: string;
  age_profile?: AgeProfile;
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
  ai_available?: boolean;
}

export interface LearningSummary {
  session: LearningSession;
  progress: LearningProgress;
  message?: string;
}
// -----------------------------
// LEARNING HISTORY AND REVIEW
// -----------------------------

export interface LearningHistoryItem {
  question_id: string;
  grade: string;
  topic: string;
  difficulty: number;
  prompt: string;
  completed: number;
  created_at: string;

  attempt_count: number;
  latest_submitted_answer: string | null;
  latest_correct: number | null;
  latest_attempt_at: string | null;
}

export interface LearningHistory {
  session_id: string;
  history: LearningHistoryItem[];
  total_questions: number;
}

export interface LearningReviewQuestion {
  question_id: string;
  grade: string;
  topic: string;
  difficulty: number;
  prompt: string;
  answer: string;
  hint: string;
  hint_used: number;
  hint_count: number;
  completed: number;
  created_at: string;
}

export interface LearningReviewAttempt {
  attempt_number: number;
  submitted_answer: string | null;
  correct: number;
  elapsed_ms: number;
  hint_used: number;
  created_at: string;
}

export interface LearningReview {
  question: LearningReviewQuestion;
  attempts: LearningReviewAttempt[];
}

// -----------------------------
// HTTP REQUEST HANDLER
// -----------------------------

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

// -----------------------------
// EXISTING MATH API
// -----------------------------

export async function getMathQuestion(
  questionId: string,
  language: Language
): Promise<MathQuestion> {
  return apiRequest<MathQuestion>(
    `/math/question/${encodeURIComponent(questionId)}?language=${encodeURIComponent(language)}`
  );
}

export async function checkMathAnswer(
  questionId: string,
  answer: string,
  language: Language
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

// -----------------------------
// LEARNING SESSION
// -----------------------------

export async function createLearningSession(
  grade: string,
  language: Language,
  sessionId?: string,
  age: Age = 9
): Promise<LearningSession> {
  if (age < 4 || age > 15) {
    throw new Error(
      "Ages 1–3 use parent-guided mode and cannot start independent sessions."
    );
  }

  const data = await apiRequest<LearningSession>("/learning/session", {
    method: "POST",
    body: JSON.stringify({
      grade,
      age,
      language,
      ...(sessionId ? { session_id: sessionId } : {}),
    }),
  });

  if (
    !data ||
    typeof data.session_id !== "string" ||
    typeof data.age !== "number"
  ) {
    throw new Error("The server returned an invalid learning session.");
  }

  return data;
}

// -----------------------------
// GET NEXT ADAPTIVE QUESTION
// -----------------------------

export async function getNextLearningQuestion(
  sessionId: string
): Promise<LearningQuestion> {
  const params = new URLSearchParams({
    session_id: sessionId,
  });

  const data = await apiRequest<LearningQuestion>(
    `/learning/next?${params.toString()}`
  );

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

// -----------------------------
// REQUEST A LEARNING HINT
// -----------------------------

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

// -----------------------------
// SUBMIT ANSWER
// -----------------------------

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

// -----------------------------
// GET TOPIC AND OVERALL PROGRESS
// -----------------------------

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

// -----------------------------
// GET COMPLETE LEARNING SUMMARY
// -----------------------------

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
// -----------------------------
// GET LEARNING QUESTION HISTORY
// -----------------------------

export async function getLearningHistory(
  sessionId: string
): Promise<LearningHistory> {
  const params = new URLSearchParams({
    session_id: sessionId,
  });

  const data = await apiRequest<LearningHistory>(
    `/learning/history?${params.toString()}`
  );

  if (
    !data ||
    !Array.isArray(data.history) ||
    typeof data.total_questions !== "number"
  ) {
    throw new Error("The learning history returned by the server is invalid.");
  }

  return data;
}

// -----------------------------
// GET INDIVIDUAL ANSWER REVIEW
// -----------------------------

export async function getLearningReview(
  sessionId: string,
  questionId: string
): Promise<LearningReview> {
  const params = new URLSearchParams({
    session_id: sessionId,
    question_id: questionId,
  });

  const data = await apiRequest<LearningReview>(
    `/learning/review?${params.toString()}`
  );

  if (
    !data ||
    !data.question ||
    !Array.isArray(data.attempts)
  ) {
    throw new Error("The answer review returned by the server is invalid.");
  }

  return data;
}