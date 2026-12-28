import { useEffect, useRef, useState } from "react";
import "../App.css";

import {
  createLearningSession,
  getNextLearningQuestion,
  getLearningHistory,
  getLearningReview,
  requestLearningHint,
  submitLearningAnswer,
  SUPPORTED_LANGUAGES,
  LANGUAGE_NAMES,
  type Age,
  type Language,
  type LearningAnswerResult,
  type LearningHistory,
  type LearningProgress,
  type LearningQuestion,
  type LearningReview,
} from "../services/api";
import {
  getLearnerProfile,
  saveLearnerProfile,
} from "../services/learnerProfile";

const GRADES = [
  "UKG", "Class 1", "Class 2", "Class 3",
  "Class 4", "Class 5", "Class 6", "Class 7",
];

const AGES: Age[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const VOICE_LANGUAGES: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  bn: "bn-IN",
  gu: "gu-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  mr: "mr-IN",
  od: "od-IN",
  pa: "pa-IN",
  ta: "ta-IN",
  te: "te-IN",
};

function getSuggestedGrade(age: number): string {
  if (age <= 5) return "UKG";
  if (age === 6) return "Class 1";
  if (age === 7) return "Class 2";
  if (age === 8) return "Class 3";
  if (age === 9) return "Class 4";
  if (age === 10) return "Class 5";
  if (age === 11) return "Class 6";
  return "Class 7";
}

type UiText = {
  welcome: string;
  subtitle: string;
  chooseLanguage: string;
  chooseAge: string;
  chooseGrade: string;
  suggestedGrade: string;
  ageGroup: string;
  ageGroups: {
    parent: string;
    early: string;
    primary: string;
    upper: string;
    advanced: string;
  };
  parentMode: string;
  parentTitle: string;
  parentSubtitle: string;
  parentActivities: string[];
  activityTitles: string[];
  parentNote: string;
  parentBack: string;
  start: string;
  dashboard: string;
  overallMastery: string;
  level: string;
  topicProgress: string;
  practice: string;
  question: string;
  answerPlaceholder: string;
  check: string;
  hint: string;
  hideHint: string;
  next: string;
  back: string;
  speak: string;
  correct: string;
  incorrect: string;
  loading: string;
  error: string;
  attempts: string;
  accuracy: string;
  topic: string;
  difficulty: string;
  tryAgain: string;
  hintTitle: string;
  owlGreeting: string;
  progressEmpty: string;
  footer: string;
  languageHelp: string;
  ageHelp: string;
  gradeHelp: string;
  years: string;
  ageLabel: string;
  levelLabel: string;
  speechUnsupported: string;
  parentEyebrow: string;
  learningEyebrow: string;
  spaceEyebrow: string;
};

const UI_TEXT: Record<Language, UiText> = {
  en: {
    welcome: "Welcome, Little Explorer!",
    subtitle: "Let's make mathematics an adventure.",
    chooseLanguage: "Choose your language",
    chooseAge: "How old are you?",
    chooseGrade: "Which class are you in?",
    suggestedGrade: "Suggested class",
    ageGroup: "Learning stage",
    ageGroups: {
      parent: "Parent-guided learning",
      early: "Early learning",
      primary: "Foundational mathematics",
      upper: "Developing mathematical thinking",
      advanced: "Advanced mathematics practice",
    },
    parentMode: "Parent-guided mode",
    parentTitle: "Explore maths together!",
    parentSubtitle: "A parent or caregiver can guide young learners through these simple activities.",
    parentActivities: [
      "Count everyday objects together, such as toys, fruits or blocks.",
      "Find circles, squares and triangles around you.",
      "Sort objects by colour, size or shape and talk about the groups.",
    ],
    activityTitles: ["Counting", "Shapes", "Sorting"],
    parentNote: "These are guided activities, not independent tests. Stay with the child and keep learning playful.",
    parentBack: "Back to age selection",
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
    languageHelp: "Choose the language you feel comfortable learning in.",
    ageHelp: "Select your age to get a suggested learning stage.",
    gradeHelp: "You can choose another supported class.",
    years: "years",
    ageLabel: "Age",
    levelLabel: "Level",
    speechUnsupported: "Speech is not supported in this browser.",
    parentEyebrow: "MATHORA · PARENT MODE",
    learningEyebrow: "LEARN • EXPLORE • UNDERSTAND",
    spaceEyebrow: "MATHORA LEARNING SPACE",
  },

  hi: {
    welcome: "स्वागत है, नन्हे खोजकर्ता!",
    subtitle: "आइए गणित को मज़ेदार बनाएं।",
    chooseLanguage: "अपनी भाषा चुनें",
    chooseAge: "आपकी उम्र कितनी है?",
    chooseGrade: "आप किस कक्षा में पढ़ते हैं?",
    suggestedGrade: "सुझाई गई कक्षा",
    ageGroup: "सीखने का चरण",
    ageGroups: {
      parent: "माता-पिता के साथ सीखना",
      early: "प्रारंभिक सीखने का चरण",
      primary: "बुनियादी गणित",
      upper: "विकसित होती गणितीय सोच",
      advanced: "उन्नत गणितीय अभ्यास",
    },
    parentMode: "माता-पिता के साथ सीखें",
    parentTitle: "आइए साथ में गणित सीखें!",
    parentSubtitle: "छोटे बच्चों के लिए माता-पिता या देखभाल करने वाले इन गतिविधियों में मदद कर सकते हैं।",
    parentActivities: [
      "खिलौनों, फलों या ब्लॉक्स जैसी चीज़ें साथ में गिनें।",
      "आसपास वृत्त, वर्ग और त्रिभुज जैसी आकृतियाँ खोजें।",
      "चीज़ों को रंग, आकार या आकृति के अनुसार अलग-अलग समूहों में रखें।",
    ],
    activityTitles: ["गिनती", "आकार", "छँटाई"],
    parentNote: "ये मार्गदर्शन वाली गतिविधियाँ हैं, स्वतंत्र परीक्षाएँ नहीं। बच्चे के साथ रहें और सीखने को मज़ेदार बनाएँ।",
    parentBack: "उम्र चुनने पर वापस जाएँ",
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
    languageHelp: "अपनी पसंद की भाषा चुनें।",
    ageHelp: "सही सीखने का चरण जानने के लिए अपनी उम्र चुनें।",
    gradeHelp: "आप कोई दूसरी उपलब्ध कक्षा भी चुन सकते हैं।",
    years: "वर्ष",
    ageLabel: "उम्र",
    levelLabel: "स्तर",
    speechUnsupported: "इस ब्राउज़र में आवाज़ की सुविधा उपलब्ध नहीं है।",
    parentEyebrow: "MATHORA · माता-पिता मोड",
    learningEyebrow: "सीखें • खोजें • समझें",
    spaceEyebrow: "MATHORA सीखने का स्थान",
  },

  bn: {
    welcome: "স্বাগতম, ছোট্ট অনুসন্ধানকারী!",
    subtitle: "চলো গণিতকে মজার করে তুলি।",
    chooseLanguage: "আপনার ভাষা বেছে নিন",
    chooseAge: "আপনার বয়স কত?",
    chooseGrade: "আপনি কোন শ্রেণিতে পড়েন?",
    suggestedGrade: "প্রস্তাবিত শ্রেণি",
    ageGroup: "শেখার পর্যায়",
    ageGroups: {
      parent: "অভিভাবকের সঙ্গে শেখা",
      early: "প্রাথমিক শেখার পর্যায়",
      primary: "মৌলিক গণিত",
      upper: "গাণিতিক চিন্তার বিকাশ",
      advanced: "উন্নত গণিত অনুশীলন",
    },
    parentMode: "অভিভাবকের সহায়তায় শেখা",
    parentTitle: "চলো একসঙ্গে গণিত শিখি!",
    parentSubtitle: "ছোট শিক্ষার্থীদের এই সহজ কাজগুলোতে অভিভাবক বা পরিচর্যাকারী সাহায্য করতে পারেন।",
    parentActivities: [
      "খেলনা, ফল বা ব্লকের মতো দৈনন্দিন জিনিস একসঙ্গে গুনুন।",
      "চারপাশে বৃত্ত, বর্গ এবং ত্রিভুজ খুঁজে বের করুন।",
      "রং, আকার বা আকৃতি অনুযায়ী জিনিসগুলো আলাদা করুন।",
    ],
    activityTitles: ["গণনা", "আকৃতি", "বাছাই"],
    parentNote: "এগুলো অভিভাবকের সহায়তায় করার কাজ, কোনো পরীক্ষা নয়। শিশুর সঙ্গে থেকে শেখাকে আনন্দময় করুন।",
    parentBack: "বয়স নির্বাচনে ফিরে যান",
    start: "শেখা শুরু করুন",
    dashboard: "আপনার শেখার যাত্রা",
    overallMastery: "সামগ্রিক দক্ষতা",
    level: "শেখার স্তর",
    topicProgress: "বিষয়ভিত্তিক অগ্রগতি",
    practice: "চলো অনুশীলন করি!",
    question: "সমস্যাটি সমাধান করুন",
    answerPlaceholder: "এখানে উত্তর লিখুন",
    check: "উত্তর যাচাই করুন",
    hint: "ইঙ্গিত দরকার?",
    hideHint: "ইঙ্গিত লুকান",
    next: "পরের প্রশ্ন",
    back: "হোমে ফিরে যান",
    speak: "শুনুন",
    correct: "দারুণ! আপনার উত্তর সঠিক!",
    incorrect: "ভালো চেষ্টা! বুঝে আবার চেষ্টা করুন।",
    loading: "আপনার শেখার যাত্রা প্রস্তুত হচ্ছে...",
    error: "কিছু একটা সমস্যা হয়েছে।",
    attempts: "উত্তর দেওয়া প্রশ্ন",
    accuracy: "নির্ভুলতা",
    topic: "বিষয়",
    difficulty: "কঠিনতার মাত্রা",
    tryAgain: "আবার চেষ্টা করুন",
    hintTitle: "একটি ছোট্ট ইঙ্গিত",
    owlGreeting: "হ্যালো! আমি আপনার MATHORA শেখার বন্ধু।",
    progressEmpty: "অগ্রগতি বাড়াতে প্রশ্ন সমাধান করুন!",
    footer: "শিখুন। আবিষ্কার করুন। বুঝুন।",
    languageHelp: "আপনার সুবিধামতো শেখার ভাষা বেছে নিন।",
    ageHelp: "শেখার উপযুক্ত পর্যায় পেতে আপনার বয়স নির্বাচন করুন।",
    gradeHelp: "আপনি অন্য উপলব্ধ শ্রেণিও বেছে নিতে পারেন।",
    years: "বছর",
    ageLabel: "বয়স",
    levelLabel: "স্তর",
    speechUnsupported: "এই ব্রাউজারে কথা শোনার সুবিধা নেই।",
    parentEyebrow: "MATHORA · অভিভাবক মোড",
    learningEyebrow: "শিখুন • আবিষ্কার করুন • বুঝুন",
    spaceEyebrow: "MATHORA শেখার জায়গা",
  },

  gu: {
    welcome: "સ્વાગત છે, નાના શોધક!",
    subtitle: "ચાલો ગણિતને મજેદાર બનાવીએ.",
    chooseLanguage: "તમારી ભાષા પસંદ કરો",
    chooseAge: "તમારી ઉંમર કેટલી છે?",
    chooseGrade: "તમે કયા ધોરણમાં ભણો છો?",
    suggestedGrade: "સૂચવેલું ધોરણ",
    ageGroup: "શીખવાનો તબક્કો",
    ageGroups: {
      parent: "માતા-પિતા સાથે શીખવું",
      early: "પ્રારંભિક શિક્ષણ",
      primary: "મૂળભૂત ગણિત",
      upper: "વિકસતી ગણિતીય વિચારશક્તિ",
      advanced: "ઉન્નત ગણિત અભ્યાસ",
    },
    parentMode: "માતા-પિતા સાથે શીખો",
    parentTitle: "ચાલો સાથે મળીને ગણિત શીખીએ!",
    parentSubtitle: "નાના બાળકોને આ સરળ પ્રવૃત્તિઓમાં માતા-પિતા અથવા સંભાળ રાખનાર મદદ કરી શકે છે.",
    parentActivities: [
      "રમકડાં, ફળો અથવા બ્લોક્સ જેવી વસ્તુઓ સાથે ગણો.",
      "આસપાસ વર્તુળ, ચોરસ અને ત્રિકોણ શોધો.",
      "વસ્તુઓને રંગ, કદ અથવા આકાર પ્રમાણે અલગ કરો.",
    ],
    activityTitles: ["ગણતરી", "આકાર", "વર્ગીકરણ"],
    parentNote: "આ માર્ગદર્શન હેઠળની પ્રવૃત્તિઓ છે, સ્વતંત્ર પરીક્ષાઓ નથી. બાળક સાથે રહીને શીખવાનું આનંદદાયક બનાવો.",
    parentBack: "ઉંમરની પસંદગી પર પાછા જાઓ",
    start: "શીખવાનું શરૂ કરો",
    dashboard: "તમારી શીખવાની સફર",
    overallMastery: "એકંદર પ્રગતિ",
    level: "શીખવાનું સ્તર",
    topicProgress: "વિષય પ્રમાણે પ્રગતિ",
    practice: "ચાલો અભ્યાસ કરીએ!",
    question: "આ પ્રશ્ન ઉકેલો",
    answerPlaceholder: "તમારો જવાબ અહીં લખો",
    check: "જવાબ તપાસો",
    hint: "સંકેત જોઈએ છે?",
    hideHint: "સંકેત છુપાવો",
    next: "આગળનો પ્રશ્ન",
    back: "મુખ્ય પૃષ્ઠ પર પાછા જાઓ",
    speak: "સાંભળો",
    correct: "શાબાશ! તમારો જવાબ સાચો છે!",
    incorrect: "સારો પ્રયાસ! સમજીને ફરી પ્રયાસ કરો.",
    loading: "તમારી શીખવાની સફર તૈયાર થઈ રહી છે...",
    error: "કંઈક ખોટું થયું.",
    attempts: "ઉકેલેલા પ્રશ્નો",
    accuracy: "ચોકસાઈ",
    topic: "વિષય",
    difficulty: "મુશ્કેલી",
    tryAgain: "ફરી પ્રયાસ કરો",
    hintTitle: "અહીં એક નાનો સંકેત છે",
    owlGreeting: "નમસ્તે! હું તમારો MATHORA મિત્ર છું.",
    progressEmpty: "પ્રગતિ વધારવા પ્રશ્નો ઉકેલો!",
    footer: "શીખો. શોધો. સમજો.",
    languageHelp: "તમને અનુકૂળ લાગે તેવી ભાષા પસંદ કરો.",
    ageHelp: "યોગ્ય શીખવાનો તબક્કો મેળવવા તમારી ઉંમર પસંદ કરો.",
    gradeHelp: "તમે બીજું ઉપલબ્ધ ધોરણ પણ પસંદ કરી શકો છો.",
    years: "વર્ષ",
    ageLabel: "ઉંમર",
    levelLabel: "સ્તર",
    speechUnsupported: "આ બ્રાઉઝરમાં અવાજની સુવિધા ઉપલબ્ધ નથી.",
    parentEyebrow: "MATHORA · વાલી મોડ",
    learningEyebrow: "શીખો • શોધો • સમજો",
    spaceEyebrow: "MATHORA શિક્ષણ જગ્યા",
  },

  kn: {
    welcome: "ಸ್ವಾಗತ, ಪುಟ್ಟ ಅನ್ವೇಷಕರೇ!",
    subtitle: "ಗಣಿತವನ್ನು ಮೋಜಿನ ಸಾಹಸವನ್ನಾಗಿಸೋಣ.",
    chooseLanguage: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    chooseAge: "ನಿಮ್ಮ ವಯಸ್ಸು ಎಷ್ಟು?",
    chooseGrade: "ನೀವು ಯಾವ ತರಗತಿಯಲ್ಲಿ ಓದುತ್ತೀರಿ?",
    suggestedGrade: "ಸೂಚಿಸಿದ ತರಗತಿ",
    ageGroup: "ಕಲಿಕೆಯ ಹಂತ",
    ageGroups: {
      parent: "ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನದಲ್ಲಿ ಕಲಿಕೆ",
      early: "ಆರಂಭಿಕ ಕಲಿಕೆ",
      primary: "ಮೂಲ ಗಣಿತ",
      upper: "ಗಣಿತೀಯ ಚಿಂತನೆಯ ಬೆಳವಣಿಗೆ",
      advanced: "ಉನ್ನತ ಗಣಿತ ಅಭ್ಯಾಸ",
    },
    parentMode: "ಪೋಷಕರೊಂದಿಗೆ ಕಲಿಕೆ",
    parentTitle: "ಒಟ್ಟಿಗೆ ಗಣಿತವನ್ನು ಅನ್ವೇಷಿಸೋಣ!",
    parentSubtitle: "ಚಿಕ್ಕ ಮಕ್ಕಳಿಗೆ ಈ ಸರಳ ಚಟುವಟಿಕೆಗಳಲ್ಲಿ ಪೋಷಕರು ಅಥವಾ ಆರೈಕೆದಾರರು ಸಹಾಯ ಮಾಡಬಹುದು.",
    parentActivities: [
      "ಆಟಿಕೆಗಳು, ಹಣ್ಣುಗಳು ಅಥವಾ ಬ್ಲಾಕ್‌ಗಳನ್ನು ಒಟ್ಟಿಗೆ ಎಣಿಸಿ.",
      "ಸುತ್ತಮುತ್ತ ವೃತ್ತ, ಚೌಕ ಮತ್ತು ತ್ರಿಕೋನಗಳನ್ನು ಹುಡುಕಿ.",
      "ವಸ್ತುಗಳನ್ನು ಬಣ್ಣ, ಗಾತ್ರ ಅಥವಾ ಆಕಾರದ ಪ್ರಕಾರ ವಿಂಗಡಿಸಿ.",
    ],
    activityTitles: ["ಎಣಿಕೆ", "ಆಕಾರಗಳು", "ವಿಂಗಡಣೆ"],
    parentNote: "ಇವು ಮಾರ್ಗದರ್ಶನದ ಚಟುವಟಿಕೆಗಳು, ಸ್ವತಂತ್ರ ಪರೀಕ್ಷೆಗಳಲ್ಲ. ಮಗುವಿನೊಂದಿಗೆ ಇದ್ದು ಕಲಿಕೆಯನ್ನು ಸಂತೋಷಕರವಾಗಿಸಿ.",
    parentBack: "ವಯಸ್ಸಿನ ಆಯ್ಕೆಗೆ ಹಿಂತಿರುಗಿ",
    start: "ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸಿ",
    dashboard: "ನಿಮ್ಮ ಕಲಿಕೆಯ ಪಯಣ",
    overallMastery: "ಒಟ್ಟಾರೆ ಪ್ರಾವೀಣ್ಯತೆ",
    level: "ಕಲಿಕೆಯ ಮಟ್ಟ",
    topicProgress: "ವಿಷಯವಾರು ಪ್ರಗತಿ",
    practice: "ಅಭ್ಯಾಸ ಮಾಡೋಣ!",
    question: "ಈ ಸಮಸ್ಯೆಯನ್ನು ಬಿಡಿಸಿ",
    answerPlaceholder: "ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ",
    check: "ಉತ್ತರ ಪರಿಶೀಲಿಸಿ",
    hint: "ಸುಳಿವು ಬೇಕೇ?",
    hideHint: "ಸುಳಿವು ಮರೆಮಾಡಿ",
    next: "ಮುಂದಿನ ಪ್ರಶ್ನೆ",
    back: "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    speak: "ಕೇಳಿ",
    correct: "ಅದ್ಭುತ! ನಿಮ್ಮ ಉತ್ತರ ಸರಿಯಾಗಿದೆ!",
    incorrect: "ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ! ಅರ್ಥಮಾಡಿಕೊಂಡು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    loading: "ನಿಮ್ಮ ಕಲಿಕೆಯ ಪಯಣ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    error: "ಏನೋ ತಪ್ಪಾಗಿದೆ.",
    attempts: "ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು",
    accuracy: "ನಿಖರತೆ",
    topic: "ವಿಷಯ",
    difficulty: "ಕಠಿಣತೆ",
    tryAgain: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    hintTitle: "ಇಲ್ಲಿದೆ ಒಂದು ಸಣ್ಣ ಸುಳಿವು",
    owlGreeting: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ MATHORA ಕಲಿಕೆಯ ಸ್ನೇಹಿತ.",
    progressEmpty: "ನಿಮ್ಮ ಪ್ರಗತಿಗಾಗಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಬಿಡಿಸಿ!",
    footer: "ಕಲಿಯಿರಿ. ಅನ್ವೇಷಿಸಿ. ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.",
    languageHelp: "ನಿಮಗೆ ಅನುಕೂಲವಾದ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    ageHelp: "ಸೂಕ್ತ ಕಲಿಕೆಯ ಹಂತಕ್ಕಾಗಿ ನಿಮ್ಮ ವಯಸ್ಸನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    gradeHelp: "ನೀವು ಬೇರೆ ಲಭ್ಯವಿರುವ ತರಗತಿಯನ್ನೂ ಆಯ್ಕೆಮಾಡಬಹುದು.",
    years: "ವರ್ಷಗಳು",
    ageLabel: "ವಯಸ್ಸು",
    levelLabel: "ಹಂತ",
    speechUnsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸೌಲಭ್ಯ ಲಭ್ಯವಿಲ್ಲ.",
    parentEyebrow: "MATHORA · ಪೋಷಕರ ಮೋಡ್",
    learningEyebrow: "ಕಲಿಯಿರಿ • ಅನ್ವೇಷಿಸಿ • ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ",
    spaceEyebrow: "MATHORA ಕಲಿಕಾ ಸ್ಥಳ",
  },

  ml: {
    welcome: "സ്വാഗതം, കൊച്ചു പര്യവേക്ഷകാ!",
    subtitle: "ഗണിതം ഒരു രസകരമായ യാത്രയാക്കാം.",
    chooseLanguage: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    chooseAge: "നിങ്ങളുടെ വയസ്സ് എത്രയാണ്?",
    chooseGrade: "നിങ്ങൾ ഏത് ക്ലാസിലാണ്?",
    suggestedGrade: "നിർദ്ദേശിച്ച ക്ലാസ്",
    ageGroup: "പഠനഘട്ടം",
    ageGroups: {
      parent: "മാതാപിതാക്കളുടെ സഹായത്തോടെ പഠനം",
      early: "പ്രാരംഭ പഠനം",
      primary: "അടിസ്ഥാന ഗണിതം",
      upper: "ഗണിതചിന്തയുടെ വളർച്ച",
      advanced: "ഉന്നത ഗണിത പരിശീലനം",
    },
    parentMode: "മാതാപിതാക്കളോടൊപ്പം പഠിക്കുക",
    parentTitle: "നമുക്ക് ഒരുമിച്ച് ഗണിതം പഠിക്കാം!",
    parentSubtitle: "ചെറിയ കുട്ടികൾക്ക് ഈ ലളിതമായ പ്രവർത്തനങ്ങളിൽ മാതാപിതാക്കൾക്കോ പരിചരിക്കുന്നവർക്കോ സഹായിക്കാം.",
    parentActivities: [
      "കളിപ്പാട്ടങ്ങൾ, പഴങ്ങൾ, ബ്ലോക്കുകൾ എന്നിവ ഒരുമിച്ച് എണ്ണുക.",
      "ചുറ്റുപാടിൽ വൃത്തം, ചതുരം, ത്രികോണം എന്നിവ കണ്ടെത്തുക.",
      "നിറം, വലുപ്പം, ആകൃതി എന്നിവ അനുസരിച്ച് വസ്തുക്കൾ തരംതിരിക്കുക.",
    ],
    activityTitles: ["എണ്ണൽ", "ആകൃതികൾ", "തരംതിരിക്കൽ"],
    parentNote: "ഇവ മാർഗനിർദേശത്തോടെയുള്ള പ്രവർത്തനങ്ങളാണ്, പരീക്ഷകളല്ല. കുട്ടിയോടൊപ്പം നിന്ന് പഠനം രസകരമാക്കുക.",
    parentBack: "പ്രായം തിരഞ്ഞെടുക്കുന്നതിലേക്ക് മടങ്ങുക",
    start: "പഠനം ആരംഭിക്കുക",
    dashboard: "നിങ്ങളുടെ പഠനയാത്ര",
    overallMastery: "മൊത്തത്തിലുള്ള മികവ്",
    level: "പഠനനില",
    topicProgress: "വിഷയാടിസ്ഥാനത്തിലുള്ള പുരോഗതി",
    practice: "നമുക്ക് പരിശീലിക്കാം!",
    question: "ഈ പ്രശ്നം പരിഹരിക്കുക",
    answerPlaceholder: "നിങ്ങളുടെ ഉത്തരം ഇവിടെ എഴുതുക",
    check: "ഉത്തരം പരിശോധിക്കുക",
    hint: "സൂചന വേണോ?",
    hideHint: "സൂചന മറയ്ക്കുക",
    next: "അടുത്ത ചോദ്യം",
    back: "ഹോം പേജിലേക്ക് മടങ്ങുക",
    speak: "കേൾക്കുക",
    correct: "മികച്ചത്! നിങ്ങളുടെ ഉത്തരം ശരിയാണ്!",
    incorrect: "നല്ല ശ്രമം! മനസ്സിലാക്കി വീണ്ടും ശ്രമിക്കൂ.",
    loading: "നിങ്ങളുടെ പഠനയാത്ര തയ്യാറാക്കുന്നു...",
    error: "എന്തോ തെറ്റ് സംഭവിച്ചു.",
    attempts: "ഉത്തരം നൽകിയ ചോദ്യങ്ങൾ",
    accuracy: "കൃത്യത",
    topic: "വിഷയം",
    difficulty: "പ്രയാസനില",
    tryAgain: "വീണ്ടും ശ്രമിക്കുക",
    hintTitle: "ഇതാ ഒരു ചെറിയ സൂചന",
    owlGreeting: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ MATHORA പഠനസുഹൃത്താണ്.",
    progressEmpty: "പുരോഗതി നേടാൻ ചോദ്യങ്ങൾ പരിഹരിക്കുക!",
    footer: "പഠിക്കുക. കണ്ടെത്തുക. മനസ്സിലാക്കുക.",
    languageHelp: "നിങ്ങൾക്ക് സൗകര്യപ്രദമായ ഭാഷ തിരഞ്ഞെടുക്കുക.",
    ageHelp: "അനുയോജ്യമായ പഠനഘട്ടം ലഭിക്കാൻ നിങ്ങളുടെ വയസ്സ് തിരഞ്ഞെടുക്കുക.",
    gradeHelp: "മറ്റൊരു ലഭ്യമായ ക്ലാസും തിരഞ്ഞെടുക്കാം.",
    years: "വയസ്സ്",
    ageLabel: "വയസ്സ്",
    levelLabel: "നില",
    speechUnsupported: "ഈ ബ്രൗസറിൽ ശബ്ദ സൗകര്യം ലഭ്യമല്ല.",
    parentEyebrow: "MATHORA · രക്ഷാകർതൃ മോഡ്",
    learningEyebrow: "പഠിക്കുക • കണ്ടെത്തുക • മനസ്സിലാക്കുക",
    spaceEyebrow: "MATHORA പഠനകേന്ദ്രം",
  },

  mr: {
    welcome: "स्वागत आहे, छोट्या संशोधका!",
    subtitle: "चला गणित मजेदार बनवूया.",
    chooseLanguage: "तुमची भाषा निवडा",
    chooseAge: "तुमचे वय किती आहे?",
    chooseGrade: "तुम्ही कोणत्या वर्गात आहात?",
    suggestedGrade: "सुचवलेला वर्ग",
    ageGroup: "शिकण्याचा टप्पा",
    ageGroups: {
      parent: "पालकांसोबत शिकणे",
      early: "प्रारंभिक शिक्षण",
      primary: "मूलभूत गणित",
      upper: "विकसित गणितीय विचार",
      advanced: "प्रगत गणित सराव",
    },
    parentMode: "पालकांसोबत शिकणे",
    parentTitle: "चला एकत्र गणित शिकूया!",
    parentSubtitle: "लहान मुलांसाठी पालक किंवा काळजीवाहक या सोप्या उपक्रमांमध्ये मदत करू शकतात.",
    parentActivities: [
      "खेळणी, फळे किंवा ब्लॉक्स यांसारख्या वस्तू एकत्र मोजा.",
      "आजूबाजूला वर्तुळ, चौकोन आणि त्रिकोण शोधा.",
      "वस्तू रंग, आकार किंवा प्रकारानुसार वेगळ्या गटांत ठेवा.",
    ],
    activityTitles: ["मोजणी", "आकार", "वर्गीकरण"],
    parentNote: "हे मार्गदर्शनासह करायचे उपक्रम आहेत, स्वतंत्र परीक्षा नाहीत. मुलांसोबत राहून शिकणे आनंददायी करा.",
    parentBack: "वय निवडीकडे परत जा",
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
    languageHelp: "तुम्हाला सोयीची वाटणारी भाषा निवडा.",
    ageHelp: "शिकण्याचा योग्य टप्पा सुचवण्यासाठी तुमचे वय निवडा.",
    gradeHelp: "तुम्ही दुसरा उपलब्ध वर्गही निवडू शकता.",
    years: "वर्षे",
    ageLabel: "वय",
    levelLabel: "पातळी",
    speechUnsupported: "या ब्राउझरमध्ये आवाजाची सुविधा उपलब्ध नाही.",
    parentEyebrow: "MATHORA · पालक मोड",
    learningEyebrow: "शिका • शोधा • समजून घ्या",
    spaceEyebrow: "MATHORA शिक्षण विभाग",
  },

  od: {
    welcome: "ସ୍ୱାଗତ, ଛୋଟ ଅନ୍ୱେଷକ!",
    subtitle: "ଆସନ୍ତୁ ଗଣିତକୁ ମଜାଦାର କରିବା।",
    chooseLanguage: "ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ",
    chooseAge: "ଆପଣଙ୍କ ବୟସ କେତେ?",
    chooseGrade: "ଆପଣ କେଉଁ ଶ୍ରେଣୀରେ ପଢ଼ୁଛନ୍ତି?",
    suggestedGrade: "ପରାମର୍ଶିତ ଶ୍ରେଣୀ",
    ageGroup: "ଶିକ୍ଷାର ପର୍ଯ୍ୟାୟ",
    ageGroups: {
      parent: "ଅଭିଭାବକଙ୍କ ସହିତ ଶିକ୍ଷା",
      early: "ପ୍ରାରମ୍ଭିକ ଶିକ୍ଷା",
      primary: "ମୌଳିକ ଗଣିତ",
      upper: "ଗଣିତୀୟ ଚିନ୍ତାଧାରାର ବିକାଶ",
      advanced: "ଉନ୍ନତ ଗଣିତ ଅଭ୍ୟାସ",
    },
    parentMode: "ଅଭିଭାବକଙ୍କ ସହିତ ଶିଖନ୍ତୁ",
    parentTitle: "ଆସନ୍ତୁ ଏକାଠି ଗଣିତ ଶିଖିବା!",
    parentSubtitle: "ଛୋଟ ପିଲାମାନଙ୍କୁ ଏହି ସହଜ କାର୍ଯ୍ୟରେ ଅଭିଭାବକ କିମ୍ବା ଯତ୍ନକାରୀ ସାହାଯ୍ୟ କରିପାରିବେ।",
    parentActivities: [
      "ଖେଳନା, ଫଳ କିମ୍ବା ବ୍ଲକ୍ ଏକାଠି ଗଣନ୍ତୁ।",
      "ଚାରିପାଖରେ ବୃତ୍ତ, ବର୍ଗ ଏବଂ ତ୍ରିଭୁଜ ଖୋଜନ୍ତୁ।",
      "ରଙ୍ଗ, ଆକାର କିମ୍ବା ଆକୃତି ଅନୁସାରେ ଜିନିଷଗୁଡ଼ିକୁ ସଜାନ୍ତୁ।",
    ],
    activityTitles: ["ଗଣନା", "ଆକୃତି", "ବର୍ଗୀକରଣ"],
    parentNote: "ଏଗୁଡ଼ିକ ମାର୍ଗଦର୍ଶନ ସହିତ କରାଯାଉଥିବା କାର୍ଯ୍ୟ, ପରୀକ୍ଷା ନୁହେଁ। ପିଲାଙ୍କ ସହିତ ରହି ଶିକ୍ଷାକୁ ମଜାଦାର କରନ୍ତୁ।",
    parentBack: "ବୟସ ଚୟନକୁ ଫେରନ୍ତୁ",
    start: "ଶିଖିବା ଆରମ୍ଭ କରନ୍ତୁ",
    dashboard: "ଆପଣଙ୍କ ଶିକ୍ଷା ଯାତ୍ରା",
    overallMastery: "ମୋଟ ଦକ୍ଷତା",
    level: "ଶିକ୍ଷା ସ୍ତର",
    topicProgress: "ବିଷୟ ଅନୁସାରେ ଅଗ୍ରଗତି",
    practice: "ଆସନ୍ତୁ ଅଭ୍ୟାସ କରିବା!",
    question: "ଏହି ପ୍ରଶ୍ନ ସମାଧାନ କରନ୍ତୁ",
    answerPlaceholder: "ଆପଣଙ୍କ ଉତ୍ତର ଏଠାରେ ଲେଖନ୍ତୁ",
    check: "ଉତ୍ତର ଯାଞ୍ଚ କରନ୍ତୁ",
    hint: "ସଙ୍କେତ ଦରକାର କି?",
    hideHint: "ସଙ୍କେତ ଲୁଚାନ୍ତୁ",
    next: "ପରବର୍ତ୍ତୀ ପ୍ରଶ୍ନ",
    back: "ମୁଖ୍ୟ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ",
    speak: "ଶୁଣନ୍ତୁ",
    correct: "ବହୁତ ଭଲ! ଆପଣଙ୍କ ଉତ୍ତର ଠିକ୍!",
    incorrect: "ଭଲ ଚେଷ୍ଟା! ବୁଝି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
    loading: "ଆପଣଙ୍କ ଶିକ୍ଷା ଯାତ୍ରା ପ୍ରସ୍ତୁତ ହେଉଛି...",
    error: "କିଛି ଭୁଲ ହୋଇଛି।",
    attempts: "ଉତ୍ତର ଦେଇଥିବା ପ୍ରଶ୍ନ",
    accuracy: "ସଠିକତା",
    topic: "ବିଷୟ",
    difficulty: "କଠିନତା",
    tryAgain: "ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ",
    hintTitle: "ଏଠାରେ ଏକ ଛୋଟ ସଙ୍କେତ ଅଛି",
    owlGreeting: "ନମସ୍କାର! ମୁଁ ଆପଣଙ୍କ MATHORA ସାଥୀ।",
    progressEmpty: "ଅଗ୍ରଗତି ପାଇଁ ପ୍ରଶ୍ନ ସମାଧାନ କରନ୍ତୁ!",
    footer: "ଶିଖନ୍ତୁ। ଖୋଜନ୍ତୁ। ବୁଝନ୍ତୁ।",
    languageHelp: "ଆପଣଙ୍କୁ ସୁବିଧାଜନକ ଲାଗୁଥିବା ଭାଷା ବାଛନ୍ତୁ।",
    ageHelp: "ଉପଯୁକ୍ତ ଶିକ୍ଷା ପର୍ଯ୍ୟାୟ ପାଇଁ ଆପଣଙ୍କ ବୟସ ବାଛନ୍ତୁ।",
    gradeHelp: "ଆପଣ ଅନ୍ୟ ଉପଲବ୍ଧ ଶ୍ରେଣୀ ମଧ୍ୟ ବାଛିପାରିବେ।",
    years: "ବର୍ଷ",
    ageLabel: "ବୟସ",
    levelLabel: "ସ୍ତର",
    speechUnsupported: "ଏହି ବ୍ରାଉଜରରେ ଧ୍ୱନି ସୁବିଧା ଉପଲବ୍ଧ ନାହିଁ।",
    parentEyebrow: "MATHORA · ଅଭିଭାବକ ମୋଡ୍",
    learningEyebrow: "ଶିଖନ୍ତୁ • ଖୋଜନ୍ତୁ • ବୁଝନ୍ତୁ",
    spaceEyebrow: "MATHORA ଶିକ୍ଷା ସ୍ଥାନ",
  },

  pa: {
    welcome: "ਜੀ ਆਇਆਂ ਨੂੰ, ਨਿੱਕੇ ਖੋਜੀ!",
    subtitle: "ਆਓ ਗਣਿਤ ਨੂੰ ਮਜ਼ੇਦਾਰ ਬਣਾਈਏ।",
    chooseLanguage: "ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ",
    chooseAge: "ਤੁਹਾਡੀ ਉਮਰ ਕਿੰਨੀ ਹੈ?",
    chooseGrade: "ਤੁਸੀਂ ਕਿਹੜੀ ਜਮਾਤ ਵਿੱਚ ਪੜ੍ਹਦੇ ਹੋ?",
    suggestedGrade: "ਸੁਝਾਈ ਗਈ ਜਮਾਤ",
    ageGroup: "ਸਿੱਖਣ ਦਾ ਪੜਾਅ",
    ageGroups: {
      parent: "ਮਾਪਿਆਂ ਦੀ ਰਹਿਨੁਮਾਈ ਨਾਲ ਸਿੱਖਣਾ",
      early: "ਮੁੱਢਲੀ ਸਿੱਖਿਆ",
      primary: "ਬੁਨਿਆਦੀ ਗਣਿਤ",
      upper: "ਗਣਿਤੀ ਸੋਚ ਦਾ ਵਿਕਾਸ",
      advanced: "ਉੱਚ ਪੱਧਰੀ ਗਣਿਤ ਅਭਿਆਸ",
    },
    parentMode: "ਮਾਪਿਆਂ ਨਾਲ ਸਿੱਖੋ",
    parentTitle: "ਆਓ ਇਕੱਠੇ ਗਣਿਤ ਸਿੱਖੀਏ!",
    parentSubtitle: "ਛੋਟੇ ਬੱਚਿਆਂ ਨੂੰ ਇਹਨਾਂ ਸੌਖੀਆਂ ਗਤੀਵਿਧੀਆਂ ਵਿੱਚ ਮਾਪੇ ਜਾਂ ਦੇਖਭਾਲ ਕਰਨ ਵਾਲੇ ਮਦਦ ਕਰ ਸਕਦੇ ਹਨ।",
    parentActivities: [
      "ਖਿਡੌਣੇ, ਫਲ ਜਾਂ ਬਲਾਕ ਇਕੱਠੇ ਗਿਣੋ।",
      "ਆਲੇ-ਦੁਆਲੇ ਚੱਕਰ, ਵਰਗ ਅਤੇ ਤਿਕੋਣ ਲੱਭੋ।",
      "ਚੀਜ਼ਾਂ ਨੂੰ ਰੰਗ, ਆਕਾਰ ਜਾਂ ਸ਼ਕਲ ਅਨੁਸਾਰ ਵੱਖ ਕਰੋ।",
    ],
    activityTitles: ["ਗਿਣਤੀ", "ਆਕਾਰ", "ਛਾਂਟੀ"],
    parentNote: "ਇਹ ਰਹਿਨੁਮਾਈ ਵਾਲੀਆਂ ਗਤੀਵਿਧੀਆਂ ਹਨ, ਇਮਤਿਹਾਨ ਨਹੀਂ। ਬੱਚੇ ਦੇ ਨਾਲ ਰਹੋ ਅਤੇ ਸਿੱਖਣ ਨੂੰ ਮਜ਼ੇਦਾਰ ਬਣਾਓ।",
    parentBack: "ਉਮਰ ਚੁਣਨ ਵੱਲ ਵਾਪਸ ਜਾਓ",
    start: "ਸਿੱਖਣਾ ਸ਼ੁਰੂ ਕਰੋ",
    dashboard: "ਤੁਹਾਡਾ ਸਿੱਖਣ ਦਾ ਸਫ਼ਰ",
    overallMastery: "ਕੁੱਲ ਮੁਹਾਰਤ",
    level: "ਸਿੱਖਣ ਦਾ ਪੱਧਰ",
    topicProgress: "ਵਿਸ਼ੇ ਅਨੁਸਾਰ ਤਰੱਕੀ",
    practice: "ਆਓ ਅਭਿਆਸ ਕਰੀਏ!",
    question: "ਇਸ ਸਵਾਲ ਨੂੰ ਹੱਲ ਕਰੋ",
    answerPlaceholder: "ਆਪਣਾ ਜਵਾਬ ਇੱਥੇ ਲਿਖੋ",
    check: "ਜਵਾਬ ਜਾਂਚੋ",
    hint: "ਇਸ਼ਾਰਾ ਚਾਹੀਦਾ ਹੈ?",
    hideHint: "ਇਸ਼ਾਰਾ ਲੁਕਾਓ",
    next: "ਅਗਲਾ ਸਵਾਲ",
    back: "ਮੁੱਖ ਪੰਨੇ ਤੇ ਵਾਪਸ ਜਾਓ",
    speak: "ਸੁਣੋ",
    correct: "ਸ਼ਾਬਾਸ਼! ਤੁਹਾਡਾ ਜਵਾਬ ਸਹੀ ਹੈ!",
    incorrect: "ਚੰਗੀ ਕੋਸ਼ਿਸ਼! ਸਮਝ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    loading: "ਤੁਹਾਡਾ ਸਿੱਖਣ ਦਾ ਸਫ਼ਰ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ...",
    error: "ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ।",
    attempts: "ਹੱਲ ਕੀਤੇ ਸਵਾਲ",
    accuracy: "ਸ਼ੁੱਧਤਾ",
    topic: "ਵਿਸ਼ਾ",
    difficulty: "ਔਖਿਆਈ",
    tryAgain: "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ",
    hintTitle: "ਇਹ ਲਵੋ ਇੱਕ ਛੋਟਾ ਜਿਹਾ ਇਸ਼ਾਰਾ",
    owlGreeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ MATHORA ਸਿੱਖਣ ਵਾਲਾ ਦੋਸਤ ਹਾਂ।",
    progressEmpty: "ਤਰੱਕੀ ਲਈ ਸਵਾਲ ਹੱਲ ਕਰੋ!",
    footer: "ਸਿੱਖੋ। ਖੋਜੋ। ਸਮਝੋ।",
    languageHelp: "ਉਹ ਭਾਸ਼ਾ ਚੁਣੋ ਜਿਸ ਵਿੱਚ ਤੁਸੀਂ ਆਰਾਮ ਨਾਲ ਸਿੱਖ ਸਕਦੇ ਹੋ।",
    ageHelp: "ਸਿੱਖਣ ਦਾ ਢੁਕਵਾਂ ਪੜਾਅ ਲੈਣ ਲਈ ਆਪਣੀ ਉਮਰ ਚੁਣੋ।",
    gradeHelp: "ਤੁਸੀਂ ਕੋਈ ਹੋਰ ਉਪਲਬਧ ਜਮਾਤ ਵੀ ਚੁਣ ਸਕਦੇ ਹੋ।",
    years: "ਸਾਲ",
    ageLabel: "ਉਮਰ",
    levelLabel: "ਪੱਧਰ",
    speechUnsupported: "ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਆਵਾਜ਼ ਦੀ ਸਹੂਲਤ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।",
    parentEyebrow: "MATHORA · ਮਾਪੇ ਮੋਡ",
    learningEyebrow: "ਸਿੱਖੋ • ਖੋਜੋ • ਸਮਝੋ",
    spaceEyebrow: "MATHORA ਸਿੱਖਣ ਦੀ ਥਾਂ",
  },

  ta: {
    welcome: "வரவேற்கிறோம், குட்டி ஆராய்ச்சியாளரே!",
    subtitle: "கணிதத்தை ஒரு சுவாரஸ்யமான பயணமாக மாற்றுவோம்.",
    chooseLanguage: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    chooseAge: "உங்கள் வயது என்ன?",
    chooseGrade: "நீங்கள் எந்த வகுப்பில் படிக்கிறீர்கள்?",
    suggestedGrade: "பரிந்துரைக்கப்பட்ட வகுப்பு",
    ageGroup: "கற்றல் நிலை",
    ageGroups: {
      parent: "பெற்றோர் வழிகாட்டுதலுடன் கற்றல்",
      early: "தொடக்கக் கற்றல்",
      primary: "அடிப்படை கணிதம்",
      upper: "கணிதச் சிந்தனை வளர்ச்சி",
      advanced: "மேம்பட்ட கணிதப் பயிற்சி",
    },
    parentMode: "பெற்றோருடன் கற்றல்",
    parentTitle: "ஒன்றாகக் கணிதத்தை ஆராய்வோம்!",
    parentSubtitle: "சிறு குழந்தைகளுக்கு இந்த எளிய செயல்பாடுகளில் பெற்றோர் அல்லது பராமரிப்பாளர் உதவலாம்.",
    parentActivities: [
      "பொம்மைகள், பழங்கள் அல்லது கட்டைகளை ஒன்றாக எண்ணுங்கள்.",
      "சுற்றிலும் வட்டம், சதுரம் மற்றும் முக்கோணங்களைத் தேடுங்கள்.",
      "நிறம், அளவு அல்லது வடிவத்தின் அடிப்படையில் பொருட்களைப் பிரியுங்கள்.",
    ],
    activityTitles: ["எண்ணுதல்", "வடிவங்கள்", "வகைப்படுத்துதல்"],
    parentNote: "இவை வழிகாட்டுதலுடன் செய்யும் செயல்பாடுகள்; தேர்வுகள் அல்ல. குழந்தையுடன் இருந்து கற்றலை மகிழ்ச்சியாக்குங்கள்.",
    parentBack: "வயது தேர்வுக்குத் திரும்பு",
    start: "கற்றலைத் தொடங்கு",
    dashboard: "உங்கள் கற்றல் பயணம்",
    overallMastery: "மொத்தத் திறன்",
    level: "கற்றல் நிலை",
    topicProgress: "தலைப்பு வாரியான முன்னேற்றம்",
    practice: "பயிற்சி செய்வோம்!",
    question: "இந்தக் கணக்கைத் தீர்க்கவும்",
    answerPlaceholder: "உங்கள் பதிலை இங்கே எழுதுங்கள்",
    check: "பதிலைச் சரிபார்க்கவும்",
    hint: "குறிப்பு வேண்டுமா?",
    hideHint: "குறிப்பை மறை",
    next: "அடுத்த கேள்வி",
    back: "முகப்புக்குத் திரும்பு",
    speak: "கேளுங்கள்",
    correct: "அருமை! உங்கள் பதில் சரியானது!",
    incorrect: "நல்ல முயற்சி! புரிந்துகொண்டு மீண்டும் முயற்சிக்கவும்.",
    loading: "உங்கள் கற்றல் பயணம் தயாராகிறது...",
    error: "ஏதோ தவறு ஏற்பட்டது.",
    attempts: "பதிலளித்த கேள்விகள்",
    accuracy: "துல்லியம்",
    topic: "தலைப்பு",
    difficulty: "கடினத்தன்மை",
    tryAgain: "மீண்டும் முயற்சிக்கவும்",
    hintTitle: "இதோ ஒரு சிறிய குறிப்பு",
    owlGreeting: "வணக்கம்! நான் உங்கள் MATHORA கற்றல் நண்பன்.",
    progressEmpty: "முன்னேறக் கேள்விகளைத் தீர்க்கவும்!",
    footer: "கற்கவும். ஆராயவும். புரிந்துகொள்ளவும்.",
    languageHelp: "உங்களுக்கு வசதியான மொழியைத் தேர்ந்தெடுக்கவும்.",
    ageHelp: "சரியான கற்றல் நிலையைப் பெற உங்கள் வயதைத் தேர்ந்தெடுக்கவும்.",
    gradeHelp: "வேறு கிடைக்கக்கூடிய வகுப்பையும் தேர்ந்தெடுக்கலாம்.",
    years: "வயது",
    ageLabel: "வயது",
    levelLabel: "நிலை",
    speechUnsupported: "இந்த உலாவியில் குரல் வசதி இல்லை.",
    parentEyebrow: "MATHORA · பெற்றோர் முறை",
    learningEyebrow: "கற்கவும் • ஆராயவும் • புரிந்துகொள்ளவும்",
    spaceEyebrow: "MATHORA கற்றல் இடம்",
  },

  te: {
    welcome: "స్వాగతం, చిన్న అన్వేషకుడా!",
    subtitle: "గణితాన్ని ఒక సరదా ప్రయాణంగా మార్చుకుందాం.",
    chooseLanguage: "మీ భాషను ఎంచుకోండి",
    chooseAge: "మీ వయస్సు ఎంత?",
    chooseGrade: "మీరు ఏ తరగతిలో చదువుతున్నారు?",
    suggestedGrade: "సూచించిన తరగతి",
    ageGroup: "నేర్చుకునే దశ",
    ageGroups: {
      parent: "తల్లిదండ్రుల మార్గదర్శకత్వంలో నేర్చుకోవడం",
      early: "ప్రారంభ అభ్యాసం",
      primary: "ప్రాథమిక గణితం",
      upper: "గణిత ఆలోచనా వికాసం",
      advanced: "ఉన్నత గణిత అభ్యాసం",
    },
    parentMode: "తల్లిదండ్రులతో నేర్చుకోండి",
    parentTitle: "కలిసి గణితాన్ని అన్వేషిద్దాం!",
    parentSubtitle: "చిన్న పిల్లలకు ఈ సులభమైన కార్యకలాపాల్లో తల్లిదండ్రులు లేదా సంరక్షకులు సహాయం చేయవచ్చు.",
    parentActivities: [
      "బొమ్మలు, పండ్లు లేదా బ్లాక్‌లను కలిసి లెక్కించండి.",
      "చుట్టూ వృత్తాలు, చతురస్రాలు మరియు త్రిభుజాలను కనుగొనండి.",
      "వస్తువులను రంగు, పరిమాణం లేదా ఆకారం ప్రకారం వేరు చేయండి.",
    ],
    activityTitles: ["లెక్కింపు", "ఆకారాలు", "వర్గీకరణ"],
    parentNote: "ఇవి మార్గదర్శకత్వంతో చేసే కార్యకలాపాలు, పరీక్షలు కావు. పిల్లలతో ఉండి నేర్చుకోవడాన్ని సరదాగా చేయండి.",
    parentBack: "వయస్సు ఎంపికకు తిరిగి వెళ్ళండి",
    start: "నేర్చుకోవడం ప్రారంభించండి",
    dashboard: "మీ అభ్యాస ప్రయాణం",
    overallMastery: "మొత్తం నైపుణ్యం",
    level: "అభ్యాస స్థాయి",
    topicProgress: "అంశాల వారీగా పురోగతి",
    practice: "అభ్యాసం చేద్దాం!",
    question: "ఈ సమస్యను పరిష్కరించండి",
    answerPlaceholder: "మీ సమాధానాన్ని ఇక్కడ రాయండి",
    check: "సమాధానాన్ని తనిఖీ చేయండి",
    hint: "సూచన కావాలా?",
    hideHint: "సూచనను దాచండి",
    next: "తదుపరి ప్రశ్న",
    back: "ముఖ్య పేజీకి తిరిగి వెళ్ళండి",
    speak: "వినండి",
    correct: "అద్భుతం! మీ సమాధానం సరైనది!",
    incorrect: "మంచి ప్రయత్నం! అర్థం చేసుకుని మళ్లీ ప్రయత్నించండి.",
    loading: "మీ అభ్యాస ప్రయాణం సిద్ధమవుతోంది...",
    error: "ఏదో తప్పు జరిగింది.",
    attempts: "సమాధానమిచ్చిన ప్రశ్నలు",
    accuracy: "ఖచ్చితత్వం",
    topic: "అంశం",
    difficulty: "కఠినత",
    tryAgain: "మళ్లీ ప్రయత్నించండి",
    hintTitle: "ఇదిగో ఒక చిన్న సూచన",
    owlGreeting: "నమస్కారం! నేను మీ MATHORA అభ్యాస స్నేహితుడిని.",
    progressEmpty: "పురోగతి కోసం ప్రశ్నలను పరిష్కరించండి!",
    footer: "నేర్చుకోండి. అన్వేషించండి. అర్థం చేసుకోండి.",
    languageHelp: "మీకు సౌకర్యంగా ఉండే భాషను ఎంచుకోండి.",
    ageHelp: "సరైన అభ్యాస దశను పొందడానికి మీ వయస్సును ఎంచుకోండి.",
    gradeHelp: "మీరు మరొక అందుబాటులో ఉన్న తరగతిని కూడా ఎంచుకోవచ్చు.",
    years: "సంవత్సరాలు",
    ageLabel: "వయస్సు",
    levelLabel: "స్థాయి",
    speechUnsupported: "ఈ బ్రౌజర్‌లో వాయిస్ సదుపాయం అందుబాటులో లేదు.",
    parentEyebrow: "MATHORA · తల్లిదండ్రుల మోడ్",
    learningEyebrow: "నేర్చుకోండి • అన్వేషించండి • అర్థం చేసుకోండి",
    spaceEyebrow: "MATHORA అభ్యాస స్థలం",
  },
};

type HistoryText = {
  history: string;
  historyTitle: string;
  close: string;
  noHistory: string;
  notAttempted: string;
  review: string;
  backToHistory: string;
  correctAnswer: string;
  yourAttempts: string;
  yourAnswer: string;
  notRecorded: string;
  timeTaken: string;
  hintUsed: string;
  yes: string;
  no: string;
  attempt: string;
  noAttempts: string;
};

const HISTORY_TEXT: Record<Language, HistoryText> = {
  en: {
    history: "History",
    historyTitle: "Question History",
    close: "Close",
    noHistory: "No questions found yet.",
    notAttempted: "Not attempted",
    review: "Review",
    backToHistory: "Back to history",
    correctAnswer: "Correct answer",
    yourAttempts: "Your attempts",
    yourAnswer: "Your answer",
    notRecorded: "Not recorded",
    timeTaken: "Time taken",
    hintUsed: "Hint used",
    yes: "Yes",
    no: "No",
    attempt: "Attempt",
    noAttempts: "No submitted answers found.",
  },
  hi: {
    history: "इतिहास",
    historyTitle: "प्रश्नों का इतिहास",
    close: "बंद करें",
    noHistory: "अभी तक कोई प्रश्न नहीं मिला।",
    notAttempted: "प्रयास नहीं किया",
    review: "समीक्षा करें",
    backToHistory: "इतिहास पर वापस जाएँ",
    correctAnswer: "सही उत्तर",
    yourAttempts: "आपके प्रयास",
    yourAnswer: "आपका उत्तर",
    notRecorded: "दर्ज नहीं है",
    timeTaken: "लगा समय",
    hintUsed: "संकेत का उपयोग",
    yes: "हाँ",
    no: "नहीं",
    attempt: "प्रयास",
    noAttempts: "कोई उत्तर दर्ज नहीं मिला।",
  },
  bn: {
    history: "ইতিহাস",
    historyTitle: "প্রশ্নের ইতিহাস",
    close: "বন্ধ করুন",
    noHistory: "এখনও কোনো প্রশ্ন পাওয়া যায়নি।",
    notAttempted: "চেষ্টা করা হয়নি",
    review: "পর্যালোচনা",
    backToHistory: "ইতিহাসে ফিরে যান",
    correctAnswer: "সঠিক উত্তর",
    yourAttempts: "আপনার প্রচেষ্টা",
    yourAnswer: "আপনার উত্তর",
    notRecorded: "নথিভুক্ত নয়",
    timeTaken: "সময় লেগেছে",
    hintUsed: "ইঙ্গিত ব্যবহার",
    yes: "হ্যাঁ",
    no: "না",
    attempt: "প্রচেষ্টা",
    noAttempts: "কোনো জমা দেওয়া উত্তর পাওয়া যায়নি।",
  },
  gu: {
    history: "ઇતિહાસ",
    historyTitle: "પ્રશ્નોનો ઇતિહાસ",
    close: "બંધ કરો",
    noHistory: "હજુ સુધી કોઈ પ્રશ્ન મળ્યો નથી.",
    notAttempted: "પ્રયાસ કર્યો નથી",
    review: "સમીક્ષા",
    backToHistory: "ઇતિહાસ પર પાછા જાઓ",
    correctAnswer: "સાચો જવાબ",
    yourAttempts: "તમારા પ્રયાસો",
    yourAnswer: "તમારો જવાબ",
    notRecorded: "નોંધાયેલ નથી",
    timeTaken: "લાગેલો સમય",
    hintUsed: "સંકેતનો ઉપયોગ",
    yes: "હા",
    no: "ના",
    attempt: "પ્રયાસ",
    noAttempts: "કોઈ જવાબ મળ્યો નથી.",
  },
  kn: {
    history: "ಇತಿಹಾಸ",
    historyTitle: "ಪ್ರಶ್ನೆಗಳ ಇತಿಹಾಸ",
    close: "ಮುಚ್ಚಿ",
    noHistory: "ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    notAttempted: "ಪ್ರಯತ್ನಿಸಿಲ್ಲ",
    review: "ಪರಿಶೀಲಿಸಿ",
    backToHistory: "ಇತಿಹಾಸಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    correctAnswer: "ಸರಿಯಾದ ಉತ್ತರ",
    yourAttempts: "ನಿಮ್ಮ ಪ್ರಯತ್ನಗಳು",
    yourAnswer: "ನಿಮ್ಮ ಉತ್ತರ",
    notRecorded: "ದಾಖಲಾಗಿಲ್ಲ",
    timeTaken: "ತೆಗೆದುಕೊಂಡ ಸಮಯ",
    hintUsed: "ಸುಳಿವು ಬಳಸಲಾಗಿದೆ",
    yes: "ಹೌದು",
    no: "ಇಲ್ಲ",
    attempt: "ಪ್ರಯತ್ನ",
    noAttempts: "ಸಲ್ಲಿಸಿದ ಉತ್ತರಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
  },
  ml: {
    history: "ചരിത്രം",
    historyTitle: "ചോദ്യങ്ങളുടെ ചരിത്രം",
    close: "അടയ്ക്കുക",
    noHistory: "ഇതുവരെ ചോദ്യങ്ങളൊന്നും കണ്ടെത്തിയില്ല.",
    notAttempted: "ശ്രമിച്ചിട്ടില്ല",
    review: "പരിശോധിക്കുക",
    backToHistory: "ചരിത്രത്തിലേക്ക് മടങ്ങുക",
    correctAnswer: "ശരിയായ ഉത്തരം",
    yourAttempts: "നിങ്ങളുടെ ശ്രമങ്ങൾ",
    yourAnswer: "നിങ്ങളുടെ ഉത്തരം",
    notRecorded: "രേഖപ്പെടുത്തിയിട്ടില്ല",
    timeTaken: "എടുത്ത സമയം",
    hintUsed: "സൂചന ഉപയോഗിച്ചു",
    yes: "അതെ",
    no: "ഇല്ല",
    attempt: "ശ്രമം",
    noAttempts: "സമർപ്പിച്ച ഉത്തരങ്ങളൊന്നും കണ്ടെത്തിയില്ല.",
  },
  mr: {
    history: "इतिहास",
    historyTitle: "प्रश्नांचा इतिहास",
    close: "बंद करा",
    noHistory: "अद्याप कोणतेही प्रश्न आढळले नाहीत.",
    notAttempted: "प्रयत्न केला नाही",
    review: "पुनरावलोकन",
    backToHistory: "इतिहासाकडे परत जा",
    correctAnswer: "बरोबर उत्तर",
    yourAttempts: "तुमचे प्रयत्न",
    yourAnswer: "तुमचे उत्तर",
    notRecorded: "नोंदवलेले नाही",
    timeTaken: "लागलेला वेळ",
    hintUsed: "सूचना वापरली",
    yes: "होय",
    no: "नाही",
    attempt: "प्रयत्न",
    noAttempts: "सादर केलेली उत्तरे आढळली नाहीत.",
  },
  od: {
    history: "ଇତିହାସ",
    historyTitle: "ପ୍ରଶ୍ନ ଇତିହାସ",
    close: "ବନ୍ଦ କରନ୍ତୁ",
    noHistory: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ପ୍ରଶ୍ନ ମିଳିନାହିଁ।",
    notAttempted: "ଚେଷ୍ଟା କରାଯାଇନାହିଁ",
    review: "ସମୀକ୍ଷା",
    backToHistory: "ଇତିହାସକୁ ଫେରନ୍ତୁ",
    correctAnswer: "ସଠିକ୍ ଉତ୍ତର",
    yourAttempts: "ଆପଣଙ୍କ ଚେଷ୍ଟା",
    yourAnswer: "ଆପଣଙ୍କ ଉତ୍ତର",
    notRecorded: "ରେକର୍ଡ ହୋଇନାହିଁ",
    timeTaken: "ଲାଗିଥିବା ସମୟ",
    hintUsed: "ସୂଚନା ବ୍ୟବହାର",
    yes: "ହଁ",
    no: "ନା",
    attempt: "ଚେଷ୍ଟା",
    noAttempts: "କୌଣସି ଉତ୍ତର ମିଳିନାହିଁ।",
  },
  pa: {
    history: "ਇਤਿਹਾਸ",
    historyTitle: "ਸਵਾਲਾਂ ਦਾ ਇਤਿਹਾਸ",
    close: "ਬੰਦ ਕਰੋ",
    noHistory: "ਹਾਲੇ ਕੋਈ ਸਵਾਲ ਨਹੀਂ ਮਿਲਿਆ।",
    notAttempted: "ਕੋਸ਼ਿਸ਼ ਨਹੀਂ ਕੀਤੀ",
    review: "ਸਮੀਖਿਆ ਕਰੋ",
    backToHistory: "ਇਤਿਹਾਸ ਵੱਲ ਵਾਪਸ ਜਾਓ",
    correctAnswer: "ਸਹੀ ਜਵਾਬ",
    yourAttempts: "ਤੁਹਾਡੀਆਂ ਕੋਸ਼ਿਸ਼ਾਂ",
    yourAnswer: "ਤੁਹਾਡਾ ਜਵਾਬ",
    notRecorded: "ਦਰਜ ਨਹੀਂ",
    timeTaken: "ਲੱਗਿਆ ਸਮਾਂ",
    hintUsed: "ਸੰਕੇਤ ਵਰਤਿਆ",
    yes: "ਹਾਂ",
    no: "ਨਹੀਂ",
    attempt: "ਕੋਸ਼ਿਸ਼",
    noAttempts: "ਕੋਈ ਜਮ੍ਹਾਂ ਕੀਤਾ ਜਵਾਬ ਨਹੀਂ ਮਿਲਿਆ।",
  },
  ta: {
    history: "வரலாறு",
    historyTitle: "கேள்வி வரலாறு",
    close: "மூடு",
    noHistory: "இதுவரை கேள்விகள் எதுவும் இல்லை.",
    notAttempted: "முயற்சிக்கப்படவில்லை",
    review: "மதிப்பாய்வு",
    backToHistory: "வரலாற்றிற்குத் திரும்பு",
    correctAnswer: "சரியான பதில்",
    yourAttempts: "உங்கள் முயற்சிகள்",
    yourAnswer: "உங்கள் பதில்",
    notRecorded: "பதிவு செய்யப்படவில்லை",
    timeTaken: "எடுத்த நேரம்",
    hintUsed: "குறிப்பு பயன்படுத்தப்பட்டது",
    yes: "ஆம்",
    no: "இல்லை",
    attempt: "முயற்சி",
    noAttempts: "சமர்ப்பிக்கப்பட்ட பதில்கள் எதுவும் இல்லை.",
  },
  te: {
    history: "చరిత్ర",
    historyTitle: "ప్రశ్నల చరిత్ర",
    close: "మూసివేయండి",
    noHistory: "ఇంకా ప్రశ్నలు ఏవీ కనుగొనబడలేదు.",
    notAttempted: "ప్రయత్నించలేదు",
    review: "సమీక్షించండి",
    backToHistory: "చరిత్రకు తిరిగి వెళ్లండి",
    correctAnswer: "సరైన సమాధానం",
    yourAttempts: "మీ ప్రయత్నాలు",
    yourAnswer: "మీ సమాధానం",
    notRecorded: "నమోదు కాలేదు",
    timeTaken: "పట్టిన సమయం",
    hintUsed: "సూచన ఉపయోగించారు",
    yes: "అవును",
    no: "కాదు",
    attempt: "ప్రయత్నం",
    noAttempts: "సమర్పించిన సమాధానాలు కనుగొనబడలేదు.",
  },
};

function getAgeGroup(age: number, language: Language): string {
  const labels = UI_TEXT[language].ageGroups;

  if (age <= 3) return labels.parent;
  if (age <= 6) return labels.early;
  if (age <= 9) return labels.primary;
  if (age <= 12) return labels.upper;
  return labels.advanced;
}

function getSessionStorageKey(
  grade: string,
  language: Language,
  age: number
): string {
  return `mathora_session_${grade}_${language}_age_${age}`;
}

function App() {
  const [initialProfile] = useState(() => getLearnerProfile());

  const [language, setLanguage] = useState<Language>(
    initialProfile.language
  );

  const [age, setAge] = useState<Age>(
    initialProfile.age
  );

  const [grade, setGrade] = useState(
    initialProfile.grade
  );

  useEffect(() => {
    saveLearnerProfile({
      age,
      grade,
      language,
    });
  }, [age, grade, language]);

  const [started, setStarted] = useState(false);
  const [parentGuided, setParentGuided] = useState(false);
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

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historyData, setHistoryData] = useState<LearningHistory | null>(null);

  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewData, setReviewData] = useState<LearningReview | null>(null);

  const questionStartedAt = useRef<number>(Date.now());
  // Prevent duplicate requests and ignore responses from outdated screens.
  const answerRequestLock = useRef(false);
  const hintRequestLock = useRef(false);
  const requestVersion = useRef(0);
  const historyRequestVersion = useRef(0);
  const reviewRequestVersion = useRef(0);

  const t: UiText = UI_TEXT[language];
  const ht: HistoryText = HISTORY_TEXT[language];

  const suggestedGrade = getSuggestedGrade(age);
  const ageGroup = getAgeGroup(age, language);
  const activityTitles = t.activityTitles;

  async function openHistory() {
    if (!sessionId) return;

    const requestId = ++historyRequestVersion.current;
    reviewRequestVersion.current += 1;

    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistoryError("");
    setHistoryData(null);
    setSelectedReviewId(null);
    setReviewData(null);
    setReviewError("");
    setReviewLoading(false);

    try {
      const data = await getLearningHistory(sessionId);

      if (requestId !== historyRequestVersion.current) return;

      setHistoryData(data);
    } catch (err) {
      if (requestId !== historyRequestVersion.current) return;

      setHistoryError(err instanceof Error ? err.message : t.error);
    } finally {
      if (requestId === historyRequestVersion.current) {
        setHistoryLoading(false);
      }
    }
  }

  function closeHistory() {
    historyRequestVersion.current += 1;
    reviewRequestVersion.current += 1;

    setHistoryOpen(false);
    setHistoryData(null);
    setHistoryError("");
    setSelectedReviewId(null);
    setReviewData(null);
    setReviewError("");
    setReviewLoading(false);
  }

  async function openReview(questionId: string) {
    if (!sessionId) return;

    const requestId = ++reviewRequestVersion.current;

    setSelectedReviewId(questionId);
    setReviewData(null);
    setReviewError("");
    setReviewLoading(true);

    try {
      const data = await getLearningReview(sessionId, questionId);

      if (requestId !== reviewRequestVersion.current) return;

      setReviewData(data);
    } catch (err) {
      if (requestId !== reviewRequestVersion.current) return;

      setReviewError(err instanceof Error ? err.message : t.error);
    } finally {
      if (requestId === reviewRequestVersion.current) {
        setReviewLoading(false);
      }
    }
  }

  function closeReview() {
    reviewRequestVersion.current += 1;
    setSelectedReviewId(null);
    setReviewData(null);
    setReviewError("");
    setReviewLoading(false);
  }

  async function loadNextQuestion(activeSessionId: string) {
    const requestId = ++requestVersion.current;

    setLoading(true);
    setError("");
    try {
      const next = await getNextLearningQuestion(activeSessionId);

      // Ignore a response if the user has navigated away or started
      // another request that supersedes this one.
      if (requestId !== requestVersion.current) return;

      setQuestion(next);
      setProgress(next.progress);
      setAnswer("");
      setResult(null);
      setHint("");
      setHintVisible(false);
      questionStartedAt.current = Date.now();
    } catch (err) {
      if (requestId !== requestVersion.current) return;

      setError(err instanceof Error ? err.message : t.error);
    } finally {
      if (requestId === requestVersion.current) {
        setLoading(false);
      }
    }
  }

  async function startLearning() {
    const requestId = ++requestVersion.current;

    if (age <= 3) {
      setLoading(false);
      setParentGuided(true);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const storageKey = getSessionStorageKey(grade, language, age);
      const savedSessionId = localStorage.getItem(storageKey) || undefined;

      const session = await createLearningSession(
        grade,
        language,
        savedSessionId,
        age as Age
      );

      if (requestId !== requestVersion.current) return;

      localStorage.setItem(storageKey, session.session_id);

      setSessionId(session.session_id);
      setStarted(true);

      await loadNextQuestion(session.session_id);
    } catch (err) {
      if (requestId !== requestVersion.current) return;

      setError(err instanceof Error ? err.message : t.error);
    } finally {
      // loadNextQuestion manages loading after it starts.
      if (requestId === requestVersion.current) {
        setLoading(false);
      }
    }
  }

  async function handleSubmitAnswer() {
    if (
      !question ||
      !sessionId ||
      !answer.trim() ||
      result?.correct ||
      answerRequestLock.current
    ) {
      return;
    }

    answerRequestLock.current = true;

    const submittedQuestionId = question.question_id;
    const submittedSessionId = sessionId;
    const requestId = requestVersion.current;
    const submittedAnswer = answer.trim();

    setLoading(true);
    setError("");

    try {
      const elapsedMs = Math.max(
        0,
        Date.now() - questionStartedAt.current
      );

      const response = await submitLearningAnswer(
        submittedSessionId,
        submittedQuestionId,
        submittedAnswer,
        elapsedMs
      );

      // Do not show feedback for an old question or session.
      if (
        requestId !== requestVersion.current ||
        question?.question_id !== submittedQuestionId ||
        sessionId !== submittedSessionId
      ) {
        return;
      }

      setResult(response);
      setProgress(response.overall_progress);
    } catch (err) {
      if (
        requestId !== requestVersion.current ||
        question?.question_id !== submittedQuestionId
      ) {
        return;
      }

      setError(err instanceof Error ? err.message : t.error);
    } finally {
      answerRequestLock.current = false;

      if (requestId === requestVersion.current) {
        setLoading(false);
      }
    }
  }


  async function handleHint() {
    if (!question || !sessionId) return;

    // Hide the current hint without consuming another level.
    if (hintVisible) {
      setHintVisible(false);
      return;
    }

    // Prevent duplicate requests.
    if (hintRequestLock.current) return;

    hintRequestLock.current = true;

    const requestedQuestionId = question.question_id;
    const requestedSessionId = sessionId;
    const requestId = requestVersion.current;

    setHintLoading(true);
    setError("");

    try {
      // Every time the hidden hint is requested, fetch the next
      // progressive hint from the backend.
      const returnedHint = await requestLearningHint(
        requestedSessionId,
        requestedQuestionId
      );

      // Ignore responses belonging to an older question/session.
      if (
        requestId !== requestVersion.current ||
        question?.question_id !== requestedQuestionId ||
        sessionId !== requestedSessionId
      ) {
        return;
      }

      setHint(returnedHint);
      setHintVisible(true);
    } catch (err) {
      if (
        requestId !== requestVersion.current ||
        question?.question_id !== requestedQuestionId ||
        sessionId !== requestedSessionId
      ) {
        return;
      }

      setError(err instanceof Error ? err.message : t.error);
    } finally {
      hintRequestLock.current = false;

      if (requestId === requestVersion.current) {
        setHintLoading(false);
      }
    }
  }


  function speakQuestion() {
    if (!question || !("speechSynthesis" in window)) {
      setError(t.speechUnsupported);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(question.question);
    utterance.lang = VOICE_LANGUAGES[language];
    utterance.rate = 0.85;

    window.speechSynthesis.speak(utterance);
  }

  function goHome() {
    requestVersion.current += 1;
    window.speechSynthesis?.cancel();

    setStarted(false);
    setParentGuided(false);
    setSessionId("");
    setQuestion(null);
    setAnswer("");
    setResult(null);
    setProgress(null);
    setHint("");
    setHintVisible(false);
    setError("");
  }

  function handleAgeChange(nextAge: Age) {
    setAge(nextAge);
    setGrade(getSuggestedGrade(nextAge));
    setError("");
  }

  const topicEntries = progress ? Object.entries(progress.topics) : [];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-actions">
          <label className="language-label" htmlFor="header-language">
            {t.chooseLanguage}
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
            {SUPPORTED_LANGUAGES.map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_NAMES[code]}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="main-content">
        {!started ? (
          parentGuided ? (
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
                  <span className="eyebrow">{t.parentEyebrow}</span>
                  <h1>{t.parentTitle}</h1>
                  <p className="welcome-subtitle">{t.parentSubtitle}</p>
                  <p className="owl-greeting">
                    {t.parentMode} · {age} {t.years}
                  </p>
                </div>
              </div>

              <div className="setup-card">
                <div className="setup-heading">
                  <h2>{t.parentTitle}</h2>
                  <p>{t.parentNote}</p>
                </div>

                <div className="topic-grid">
                  {t.parentActivities.map((activity, index) => (
                    <article className="topic-card" key={index}>
                      <div className="topic-card-top">
                        <strong>
                          {["🔢", "🔷", "🧩"][index]}{" "}
                          {activityTitles[index]}
                        </strong>
                      </div>
                      <p>{activity}</p>
                    </article>
                  ))}
                </div>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setParentGuided(false)}
                >
                  {t.parentBack}
                </button>
              </div>
            </section>
          ) : (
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
                  <span className="eyebrow">{t.learningEyebrow}</span>
                  <h1>{t.welcome}</h1>
                  <p className="welcome-subtitle">{t.subtitle}</p>
                  <p className="owl-greeting">{t.owlGreeting}</p>
                </div>
              </div>

              <div className="setup-card">
                <div className="setup-heading">
                  <h2>{t.chooseLanguage}</h2>
                  <p>{t.languageHelp}</p>
                </div>

                <div className="language-options">
                  {SUPPORTED_LANGUAGES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`choice-button ${language === item ? "selected" : ""
                        }`}
                      onClick={() => setLanguage(item)}
                    >
                      {LANGUAGE_NAMES[item]}
                    </button>
                  ))}
                </div>

                <div className="setup-heading grade-heading">
                  <h2>{t.chooseAge}</h2>
                  <p>{t.ageHelp}</p>
                </div>

                <div className="grade-options">
                  {AGES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`grade-button ${age === item ? "selected" : ""
                        }`}
                      onClick={() => handleAgeChange(item)}
                      aria-pressed={age === item}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="setup-heading grade-heading">
                  <h2>{t.ageGroup}</h2>
                  <p>{ageGroup}</p>
                </div>

                {age <= 3 ? (
                  <div className="hint-box">
                    <strong>{t.parentMode}</strong>
                    <p>{t.parentSubtitle}</p>
                  </div>
                ) : (
                  <>
                    <div className="setup-heading grade-heading">
                      <h2>{t.chooseGrade}</h2>
                      <p>
                        {t.suggestedGrade}: <strong>{suggestedGrade}</strong>.{" "}
                        {t.gradeHelp}
                      </p>
                    </div>

                    <div className="grade-options">
                      {GRADES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className={`grade-button ${grade === item ? "selected" : ""
                            }`}
                          onClick={() => setGrade(item)}
                          aria-pressed={grade === item}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </>
                )}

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
                  {loading
                    ? t.loading
                    : age <= 3
                      ? t.parentMode
                      : t.start}
                  {!loading && <span aria-hidden="true"> →</span>}
                </button>
              </div>
            </section>
          )
        ) : (
          <section className="learning-section">
            <div className="learning-heading">
              <div>
                <span className="eyebrow">{t.spaceEyebrow}</span>
                <h1>{t.dashboard}</h1>
                <p>
                  {t.ageLabel} {age} · {grade} · {LANGUAGE_NAMES[language]}
                </p>
              </div>

              <div className="learning-heading-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={openHistory}
                >
                  📚 {ht.history}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={goHome}
                >
                  {t.back}
                </button>
              </div>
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
                    {t.levelLabel} {progress.overall_level} / 5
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
                      <span>
                        {t.topic}: {question.topic}
                      </span>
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
                        className={`result-box ${result.correct
                            ? "correct-result"
                            : "incorrect-result"
                          }`}
                        role="status"
                      >
                        <strong>
                          {result.correct ? "🎉 " : "💡 "}
                          {result.feedback}
                        </strong>

                        {result.explanation && <p>{result.explanation}</p>}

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
                          <p className="retry-message">{t.tryAgain}</p>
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
                  <p className="owl-message">⭐ {t.correct}</p>
                )}

                {result && !result.correct && (
                  <p className="owl-message">💙 {t.incorrect}</p>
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

            {historyOpen && (
              <div
                className="history-overlay"
                role="dialog"
                aria-modal="true"
                aria-labelledby="history-title"
              >
                <section className="history-modal">
                  <div className="history-modal-heading">
                    <div>
                      <span className="eyebrow">MATHORA</span>
                      <h2 id="history-title">{ht.historyTitle}</h2>
                    </div>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={closeHistory}
                    >
                      {ht.close} ✕
                    </button>
                  </div>

                  {historyLoading && (
                    <p className="loading-message">{t.loading}</p>
                  )}

                  {historyError && (
                    <p className="error-message" role="alert">
                      {historyError}
                    </p>
                  )}

                  {historyData && historyData.history.length === 0 && (
                    <p className="history-empty">
                      {ht.noHistory}
                    </p>
                  )}

                  {selectedReviewId && (
                    <section className="review-section">
                      <button
                        type="button"
                        className="secondary-button review-back-button"
                        onClick={closeReview}
                      >
                        ← {ht.backToHistory}
                      </button>

                      {reviewLoading && (
                        <p className="loading-message">{t.loading}</p>
                      )}

                      {reviewError && (
                        <p className="error-message" role="alert">
                          {reviewError}
                        </p>
                      )}

                      {reviewData && (
                        <>
                          <div className="review-question">
                            <span className="eyebrow">
                              {reviewData.question.topic}
                            </span>

                            <h3>{reviewData.question.prompt}</h3>
                          </div>

                          <div className="review-answer-card">
                            <span className="review-label">
                              {ht.correctAnswer}
                            </span>
                            <strong>{reviewData.question.answer}</strong>
                          </div>

                          <h3 className="review-subheading">
                            {ht.yourAttempts} ({reviewData.attempts.length})
                          </h3>

                          {reviewData.attempts.length === 0 ? (
                            <p className="history-empty">
                              {ht.noAttempts}
                            </p>
                          ) : (
                            <div className="review-attempt-list">
                              {reviewData.attempts.map((attempt) => (
                                <article
                                  className="review-attempt"
                                  key={attempt.attempt_number}
                                >
                                  <div className="review-attempt-heading">
                                    <strong>
                                      {ht.attempt} {attempt.attempt_number}
                                    </strong>

                                    <span
                                      className={
                                        attempt.correct
                                          ? "review-correct"
                                          : "review-incorrect"
                                      }
                                    >
                                      {attempt.correct
                                        ? `✓ ${t.correct}`
                                        : `✗ ${t.incorrect}`}
                                    </span>
                                  </div>

                                  <p>
                                    {ht.yourAnswer}:{" "}
                                    <strong>
                                      {attempt.submitted_answer ?? ht.notRecorded}
                                    </strong>
                                  </p>

                                  <p>
                                    {ht.timeTaken}:{" "}
                                    {Math.round(attempt.elapsed_ms / 1000)}s
                                  </p>

                                  <p>
                                    {ht.hintUsed}:{" "}
                                    {attempt.hint_used ? ht.yes : ht.no}
                                  </p>
                                </article>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </section>
                  )}

                  {!selectedReviewId &&
                    historyData &&
                    historyData.history.length > 0 && (
                      <div className="history-list">
                        {historyData.history.map((item) => (
                          <article
                            className="history-item"
                            key={item.question_id}
                          >
                            <div className="history-item-content">
                              <span className="history-topic">
                                {item.topic} · {t.difficulty}: {item.difficulty}
                              </span>

                              <p>{item.prompt}</p>

                              <span className="history-status">
                                {item.attempt_count === 0
                                  ? ht.notAttempted
                                  : item.latest_correct === 1
                                    ? `✓ ${t.correct}`
                                    : `✗ ${t.incorrect}`}
                                {" · "}
                                {t.attempts}: {item.attempt_count}
                              </span>
                            </div>

                            {item.completed === 1 && (
                              <button
                                type="button"
                                className="secondary-button"
                                onClick={() => openReview(item.question_id)}
                              >
                                {ht.review}
                              </button>
                            )}
                          </article>
                        ))}
                      </div>
                    )}
                </section>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p>MATHORA · {t.footer}</p>
        <p>MADE BY 🩵 Tejas Prajapati</p>
      </footer>
    </div>
  );
}

export default App;
