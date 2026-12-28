import type { Age, Language } from "./api";

export interface LearnerProfile {
  age: Age;
  grade: string;
  language: Language;
}

const PROFILE_STORAGE_KEY = "mathora_learner_profile";

const DEFAULT_PROFILE: LearnerProfile = {
  age: 9,
  grade: "Class 4",
  language: "en",
};

const SUPPORTED_GRADES = [
  "UKG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
];

function isValidAge(value: unknown): value is Age {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 15
  );
}

function isValidLanguage(value: unknown): value is Language {
  return (
    typeof value === "string" &&
    ["en", "hi", "bn", "gu", "kn", "ml", "mr", "od", "pa", "ta", "te"]
      .includes(value)
  );
}

function isValidGrade(value: unknown): value is string {
  return (
    typeof value === "string" &&
    SUPPORTED_GRADES.includes(value)
  );
}

export function getSuggestedGrade(age: Age): string {
  if (age <= 5) return "UKG";
  if (age === 6) return "Class 1";
  if (age === 7) return "Class 2";
  if (age === 8) return "Class 3";
  if (age === 9) return "Class 4";
  if (age === 10) return "Class 5";
  if (age === 11) return "Class 6";
  return "Class 7";
}

export function getLearnerProfile(): LearnerProfile {
  const stored = localStorage.getItem(PROFILE_STORAGE_KEY);

  if (!stored) return DEFAULT_PROFILE;

  let parsed: unknown;

  try {
    parsed = JSON.parse(stored);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return DEFAULT_PROFILE;
    }

    throw error;
  }

  if (
    typeof parsed !== "object" ||
    parsed === null
  ) {
    return DEFAULT_PROFILE;
  }

  const profile = parsed as Record<string, unknown>;

  if (
    !isValidAge(profile.age) ||
    !isValidGrade(profile.grade) ||
    !isValidLanguage(profile.language)
  ) {
    return DEFAULT_PROFILE;
  }

  return {
    age: profile.age,
    grade: profile.grade,
    language: profile.language,
  };
}

export function saveLearnerProfile(
  profile: LearnerProfile
): void {
  localStorage.setItem(
    PROFILE_STORAGE_KEY,
    JSON.stringify(profile)
  );
}
