
import { useMemo, useState } from "react";
import type { Age, Language } from "../services/api";

interface VisualMathLabProps {
  age: Age;
  language: Language;
  topic: string;
}

type Activity = "counting" | "addition" | "subtraction" | "multiplication" | "fractions";

const TEXT: Record<Language, {
  title: string;
  subtitle: string;
  counting: string;
  addition: string;
  subtraction: string;
  multiplication: string;
  fractions: string;
  check: string;
  correct: string;
  incorrect: string;
  selected: string;
  answer: string;
  reset: string;
  objects: string;
  parts: string;
  rows: string;
  columns: string;
  choose: string;
}> = {
  en: {
    title: "Visual Math Lab", subtitle: "Learn mathematics by playing and exploring.",
    counting: "Counting", addition: "Addition", subtraction: "Subtraction",
    multiplication: "Multiplication", fractions: "Fractions", check: "Check answer",
    correct: "Amazing! Your answer is correct!", incorrect: "Not quite. Try again!",
    selected: "Selected", answer: "Your answer", reset: "Reset activity",
    objects: "Select the objects to count.", parts: "Select the shaded parts.",
    rows: "Rows", columns: "Columns", choose: "Choose an activity",
  },
  hi: {
    title: "विज़ुअल गणित लैब", subtitle: "खेलकर और खोजकर गणित सीखें।",
    counting: "गिनती", addition: "जोड़", subtraction: "घटाव",
    multiplication: "गुणा", fractions: "भिन्न", check: "उत्तर जाँचें",
    correct: "शानदार! आपका उत्तर सही है!", incorrect: "फिर से कोशिश करें!",
    selected: "चुने गए", answer: "आपका उत्तर", reset: "फिर से शुरू करें",
    objects: "गिनने के लिए वस्तुएँ चुनें।", parts: "रंगीन हिस्से चुनें।",
    rows: "पंक्तियाँ", columns: "स्तंभ", choose: "गतिविधि चुनें",
  },
  bn: {
    title: "ভিজ্যুয়াল গণিত ল্যাব", subtitle: "খেলতে খেলতে গণিত শিখুন।",
    counting: "গণনা", addition: "যোগ", subtraction: "বিয়োগ",
    multiplication: "গুণ", fractions: "ভগ্নাংশ", check: "উত্তর যাচাই করুন",
    correct: "দারুণ! উত্তর সঠিক!", incorrect: "আবার চেষ্টা করুন!",
    selected: "নির্বাচিত", answer: "আপনার উত্তর", reset: "আবার শুরু করুন",
    objects: "গণনার জন্য বস্তু নির্বাচন করুন।", parts: "রঙিন অংশ নির্বাচন করুন।",
    rows: "সারি", columns: "কলাম", choose: "একটি কার্যকলাপ বেছে নিন",
  },
  gu: {
    title: "વિઝ્યુઅલ ગણિત લેબ", subtitle: "રમતાં રમતાં ગણિત શીખો.",
    counting: "ગણતરી", addition: "સરવાળો", subtraction: "બાદબાકી",
    multiplication: "ગુણાકાર", fractions: "અપૂર્ણાંક", check: "જવાબ તપાસો",
    correct: "શાબાશ! જવાબ સાચો છે!", incorrect: "ફરી પ્રયાસ કરો!",
    selected: "પસંદ કરેલ", answer: "તમારો જવાબ", reset: "ફરી શરૂ કરો",
    objects: "ગણવા માટે વસ્તુઓ પસંદ કરો.", parts: "રંગીન ભાગો પસંદ કરો.",
    rows: "હરોળ", columns: "સ્તંભ", choose: "પ્રવૃત્તિ પસંદ કરો",
  },
  kn: {
    title: "ದೃಶ್ಯ ಗಣಿತ ಪ್ರಯೋಗಾಲಯ", subtitle: "ಆಟದ ಮೂಲಕ ಗಣಿತ ಕಲಿಯಿರಿ.",
    counting: "ಎಣಿಕೆ", addition: "ಸಂಕಲನ", subtraction: "ವ್ಯವಕಲನ",
    multiplication: "ಗುಣಾಕಾರ", fractions: "ಭಿನ್ನರಾಶಿ", check: "ಉತ್ತರ ಪರಿಶೀಲಿಸಿ",
    correct: "ಅದ್ಭುತ! ಉತ್ತರ ಸರಿಯಾಗಿದೆ!", incorrect: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ!",
    selected: "ಆಯ್ಕೆಮಾಡಿದ", answer: "ನಿಮ್ಮ ಉತ್ತರ", reset: "ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ",
    objects: "ಎಣಿಸಲು ವಸ್ತುಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.", parts: "ಬಣ್ಣದ ಭಾಗಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    rows: "ಸಾಲುಗಳು", columns: "ಕಾಲಮ್‌ಗಳು", choose: "ಚಟುವಟಿಕೆ ಆಯ್ಕೆಮಾಡಿ",
  },
  ml: {
    title: "വിഷ്വൽ മാത്ത് ലാബ്", subtitle: "കളികളിലൂടെ ഗണിതം പഠിക്കൂ.",
    counting: "എണ്ണൽ", addition: "കൂട്ടൽ", subtraction: "കുറയ്ക്കൽ",
    multiplication: "ഗുണനം", fractions: "ഭിന്നസംഖ്യകൾ", check: "ഉത്തരം പരിശോധിക്കുക",
    correct: "മികച്ചത്! ഉത്തരം ശരിയാണ്!", incorrect: "വീണ്ടും ശ്രമിക്കൂ!",
    selected: "തിരഞ്ഞെടുത്തത്", answer: "നിങ്ങളുടെ ഉത്തരം", reset: "വീണ്ടും തുടങ്ങുക",
    objects: "എണ്ണാനുള്ള വസ്തുക്കൾ തിരഞ്ഞെടുക്കുക.", parts: "നിറമുള്ള ഭാഗങ്ങൾ തിരഞ്ഞെടുക്കുക.",
    rows: "വരികൾ", columns: "നിരകൾ", choose: "ഒരു പ്രവർത്തനം തിരഞ്ഞെടുക്കുക",
  },
  mr: {
    title: "व्हिज्युअल गणित लॅब", subtitle: "खेळातून गणित शिका.",
    counting: "मोजणी", addition: "बेरीज", subtraction: "वजाबाकी",
    multiplication: "गुणाकार", fractions: "अपूर्णांक", check: "उत्तर तपासा",
    correct: "छान! तुमचे उत्तर बरोबर आहे!", incorrect: "पुन्हा प्रयत्न करा!",
    selected: "निवडलेले", answer: "तुमचे उत्तर", reset: "पुन्हा सुरू करा",
    objects: "मोजण्यासाठी वस्तू निवडा.", parts: "रंगीत भाग निवडा.",
    rows: "ओळी", columns: "स्तंभ", choose: "कृती निवडा",
  },
  od: {
    title: "ଭିଜୁଆଲ୍ ଗଣିତ ଲ୍ୟାବ୍", subtitle: "ଖେଳି ଖେଳି ଗଣିତ ଶିଖନ୍ତୁ।",
    counting: "ଗଣନା", addition: "ଯୋଗ", subtraction: "ବିୟୋଗ",
    multiplication: "ଗୁଣନ", fractions: "ଭଗ୍ନାଂଶ", check: "ଉତ୍ତର ଯାଞ୍ଚ କରନ୍ତୁ",
    correct: "ବହୁତ ଭଲ! ଉତ୍ତର ଠିକ୍!", incorrect: "ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ!",
    selected: "ବଛାଯାଇଛି", answer: "ଆପଣଙ୍କ ଉତ୍ତର", reset: "ପୁଣି ଆରମ୍ଭ କରନ୍ତୁ",
    objects: "ଗଣିବା ପାଇଁ ବସ୍ତୁ ବାଛନ୍ତୁ।", parts: "ରଙ୍ଗିନ ଅଂଶ ବାଛନ୍ତୁ।",
    rows: "ଧାଡ଼ି", columns: "ସ୍ତମ୍ଭ", choose: "ଏକ କାର୍ଯ୍ୟ ବାଛନ୍ତୁ",
  },
  pa: {
    title: "ਵਿਜ਼ੂਅਲ ਗਣਿਤ ਲੈਬ", subtitle: "ਖੇਡ ਕੇ ਗਣਿਤ ਸਿੱਖੋ।",
    counting: "ਗਿਣਤੀ", addition: "ਜੋੜ", subtraction: "ਘਟਾਓ",
    multiplication: "ਗੁਣਾ", fractions: "ਭਿੰਨ", check: "ਜਵਾਬ ਜਾਂਚੋ",
    correct: "ਸ਼ਾਬਾਸ਼! ਜਵਾਬ ਸਹੀ ਹੈ!", incorrect: "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ!",
    selected: "ਚੁਣੇ ਗਏ", answer: "ਤੁਹਾਡਾ ਜਵਾਬ", reset: "ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ",
    objects: "ਗਿਣਨ ਲਈ ਚੀਜ਼ਾਂ ਚੁਣੋ।", parts: "ਰੰਗਦਾਰ ਹਿੱਸੇ ਚੁਣੋ।",
    rows: "ਕਤਾਰਾਂ", columns: "ਕਾਲਮ", choose: "ਕੋਈ ਗਤੀਵਿਧੀ ਚੁਣੋ",
  },
  ta: {
    title: "காட்சி கணித ஆய்வகம்", subtitle: "விளையாடிக் கொண்டே கணிதம் கற்கலாம்.",
    counting: "எண்ணுதல்", addition: "கூட்டல்", subtraction: "கழித்தல்",
    multiplication: "பெருக்கல்", fractions: "பின்னங்கள்", check: "பதிலைச் சரிபார்க்கவும்",
    correct: "அருமை! சரியான பதில்!", incorrect: "மீண்டும் முயற்சிக்கவும்!",
    selected: "தேர்ந்தெடுக்கப்பட்டது", answer: "உங்கள் பதில்", reset: "மீண்டும் தொடங்கவும்",
    objects: "எண்ணுவதற்கு பொருட்களைத் தேர்ந்தெடுக்கவும்.", parts: "நிறமுள்ள பகுதிகளைத் தேர்ந்தெடுக்கவும்.",
    rows: "வரிசைகள்", columns: "நெடுவரிசைகள்", choose: "செயல்பாட்டைத் தேர்ந்தெடுக்கவும்",
  },
  te: {
    title: "విజువల్ మ్యాథ్ ల్యాబ్", subtitle: "ఆటల ద్వారా గణితం నేర్చుకోండి.",
    counting: "లెక్కింపు", addition: "కూడిక", subtraction: "తీసివేత",
    multiplication: "గుణకారం", fractions: "భిన్నాలు", check: "సమాధానాన్ని తనిఖీ చేయండి",
    correct: "అద్భుతం! సమాధానం సరైనది!", incorrect: "మళ్లీ ప్రయత్నించండి!",
    selected: "ఎంచుకున్నవి", answer: "మీ సమాధానం", reset: "మళ్లీ ప్రారంభించండి",
    objects: "లెక్కించడానికి వస్తువులను ఎంచుకోండి.", parts: "రంగు భాగాలను ఎంచుకోండి.",
    rows: "వరుసలు", columns: "నిలువు వరుసలు", choose: "కార్యకలాపాన్ని ఎంచుకోండి",
  },
};

const ACTIVITY_INSTRUCTIONS: Record<Language, {
  counting: string;
  addition: string;
  subtraction: string;
  multiplication: string;
  fractions: string;
}> = {
  en: {
    counting: "Select exactly {count} objects.",
    addition: "Count both groups and find their total.",
    subtraction: "Imagine removing {removed} objects. How many remain?",
    multiplication: "Build an array. Change the rows and columns.",
    fractions: "Select 1 out of {total} equal parts.",
  },
  hi: {
    counting: "ठीक {count} वस्तुएँ चुनें।",
    addition: "दोनों समूहों को गिनें और कुल संख्या बताएँ।",
    subtraction: "{removed} वस्तुएँ हटाने के बाद कितनी बचेंगी?",
    multiplication: "पंक्तियों और स्तंभों को बदलकर समूह बनाएँ।",
    fractions: "{total} बराबर भागों में से 1 भाग चुनें।",
  },
  bn: {
    counting: "ঠিক {count}টি বস্তু নির্বাচন করুন।",
    addition: "দুটি দল গুনে মোট সংখ্যা বের করুন।",
    subtraction: "{removed}টি বস্তু সরালে কতটি থাকবে?",
    multiplication: "সারি ও কলাম পরিবর্তন করে একটি বিন্যাস তৈরি করুন।",
    fractions: "{total}টি সমান অংশের মধ্যে ১টি বেছে নিন।",
  },
  gu: {
    counting: "બરાબર {count} વસ્તુઓ પસંદ કરો.",
    addition: "બંને જૂથો ગણીને કુલ સંખ્યા શોધો.",
    subtraction: "{removed} વસ્તુઓ દૂર કર્યા પછી કેટલી બાકી રહેશે?",
    multiplication: "હરોળ અને સ્તંભ બદલીને ગોઠવણી બનાવો.",
    fractions: "{total} સમાન ભાગોમાંથી 1 ભાગ પસંદ કરો.",
  },
  kn: {
    counting: "ನಿಖರವಾಗಿ {count} ವಸ್ತುಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    addition: "ಎರಡೂ ಗುಂಪುಗಳನ್ನು ಎಣಿಸಿ ಒಟ್ಟು ಸಂಖ್ಯೆಯನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.",
    subtraction: "{removed} ವಸ್ತುಗಳನ್ನು ತೆಗೆದರೆ ಎಷ್ಟು ಉಳಿಯುತ್ತವೆ?",
    multiplication: "ಸಾಲುಗಳು ಮತ್ತು ಕಾಲಮ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ ಜೋಡಣೆ ರಚಿಸಿ.",
    fractions: "{total} ಸಮಾನ ಭಾಗಗಳಲ್ಲಿ 1 ಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  },
  ml: {
    counting: "കൃത്യമായി {count} വസ്തുക്കൾ തിരഞ്ഞെടുക്കുക.",
    addition: "രണ്ട് കൂട്ടങ്ങളിലെയും വസ്തുക്കൾ എണ്ണി ആകെ കണ്ടെത്തുക.",
    subtraction: "{removed} വസ്തുക്കൾ നീക്കിയാൽ എത്ര ബാക്കിയുണ്ടാകും?",
    multiplication: "വരികളും നിരകളും മാറ്റി ഒരു നിരയൊരുക്കുക.",
    fractions: "{total} തുല്യ ഭാഗങ്ങളിൽ നിന്ന് 1 ഭാഗം തിരഞ്ഞെടുക്കുക.",
  },
  mr: {
    counting: "अचूक {count} वस्तू निवडा.",
    addition: "दोन्ही गट मोजून एकूण संख्या शोधा.",
    subtraction: "{removed} वस्तू काढल्यावर किती उरतील?",
    multiplication: "ओळी आणि स्तंभ बदलून मांडणी तयार करा.",
    fractions: "{total} समान भागांपैकी 1 भाग निवडा.",
  },
  od: {
    counting: "ଠିକ୍ {count}ଟି ବସ୍ତୁ ବାଛନ୍ତୁ।",
    addition: "ଉଭୟ ଗୋଷ୍ଠୀକୁ ଗଣି ମୋଟ ସଂଖ୍ୟା ଖୋଜନ୍ତୁ।",
    subtraction: "{removed}ଟି ବସ୍ତୁ କାଢ଼ିଦେଲେ କେତେ ବାକି ରହିବ?",
    multiplication: "ଧାଡ଼ି ଓ ସ୍ତମ୍ଭ ବଦଳାଇ ଏକ ସଜାଣି ତିଆରି କରନ୍ତୁ।",
    fractions: "{total}ଟି ସମାନ ଭାଗରୁ 1ଟି ବାଛନ୍ତୁ।",
  },
  pa: {
    counting: "ਬਿਲਕੁਲ {count} ਚੀਜ਼ਾਂ ਚੁਣੋ।",
    addition: "ਦੋਵੇਂ ਸਮੂਹਾਂ ਨੂੰ ਗਿਣੋ ਅਤੇ ਕੁੱਲ ਪਤਾ ਕਰੋ।",
    subtraction: "{removed} ਚੀਜ਼ਾਂ ਹਟਾਉਣ ਤੋਂ ਬਾਅਦ ਕਿੰਨੀਆਂ ਬਚਣਗੀਆਂ?",
    multiplication: "ਕਤਾਰਾਂ ਅਤੇ ਕਾਲਮ ਬਦਲ ਕੇ ਬਣਤਰ ਤਿਆਰ ਕਰੋ।",
    fractions: "{total} ਬਰਾਬਰ ਹਿੱਸਿਆਂ ਵਿੱਚੋਂ 1 ਹਿੱਸਾ ਚੁਣੋ।",
  },
  ta: {
    counting: "சரியாக {count} பொருட்களைத் தேர்ந்தெடுக்கவும்.",
    addition: "இரு குழுக்களையும் எண்ணி மொத்தத்தைக் கண்டறியவும்.",
    subtraction: "{removed} பொருட்களை நீக்கினால் எத்தனை மீதமிருக்கும்?",
    multiplication: "வரிசைகளையும் நெடுவரிசைகளையும் மாற்றி அமைப்பை உருவாக்கவும்.",
    fractions: "{total} சமமான பகுதிகளில் 1 பகுதியைத் தேர்ந்தெடுக்கவும்.",
  },
  te: {
    counting: "సరిగ్గా {count} వస్తువులను ఎంచుకోండి.",
    addition: "రెండు సమూహాలను లెక్కించి మొత్తం కనుగొనండి.",
    subtraction: "{removed} వస్తువులను తీసివేస్తే ఎన్ని మిగులుతాయి?",
    multiplication: "అడ్డు వరుసలు మరియు నిలువు వరుసలను మార్చి అమరికను రూపొందించండి.",
    fractions: "{total} సమాన భాగాలలో 1 భాగాన్ని ఎంచుకోండి.",
  },
};

const ACTIVITIES: Activity[] = [
  "counting",
  "addition",
  "subtraction",
  "multiplication",
  "fractions",
];

const EMOJIS = ["⭐", "🍎", "🟡", "🧸", "🍓", "⚽"];

function getSuggestedActivity(topic: string): Activity {
  const value = topic.toLowerCase();

  if (value.includes("count")) return "counting";
  if (value.includes("add") || value.includes("sum")) return "addition";
  if (value.includes("subtract")) return "subtraction";
  if (value.includes("multip") || value.includes("times")) return "multiplication";
  if (value.includes("fraction")) return "fractions";

  return "counting";
}

export default function VisualMathLab({
  age,
  language,
  topic,
}: VisualMathLabProps) {
  const t = TEXT[language] ?? TEXT.en;
  const instructions =
    ACTIVITY_INSTRUCTIONS[language] ?? ACTIVITY_INSTRUCTIONS.en;

  const maxNumber = age <= 6 ? 5 : age <= 9 ? 10 : age <= 12 ? 15 : 20;

  const [activity, setActivity] = useState<Activity>(
    () => getSuggestedActivity(topic)
  );
  const [selectedObjects, setSelectedObjects] = useState<number[]>([]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [rows, setRows] = useState(2);
  const [columns, setColumns] = useState(3);
  const [fractionParts, setFractionParts] = useState<number[]>([]);

  const numbers = useMemo(
    () => Array.from({ length: maxNumber }, (_, index) => index + 1),
    [maxNumber]
  );

  const firstNumber = age <= 6 ? 2 : age <= 9 ? 4 : age <= 12 ? 7 : 9;
  const secondNumber = age <= 6 ? 1 : age <= 9 ? 3 : age <= 12 ? 5 : 8;

  const additionAnswer = firstNumber + secondNumber;
  const subtractionAnswer = firstNumber - secondNumber;
  const fractionTotal = age <= 6 ? 2 : 4;
  const fractionTarget = 1;

  function resetActivity() {
    setSelectedObjects([]);
    setFractionParts([]);
    setAnswer("");
    setFeedback(null);
    setRows(2);
    setColumns(3);
  }

  function changeActivity(next: Activity) {
    setActivity(next);
    resetActivity();
  }

  function toggleObject(value: number) {
    setFeedback(null);
    setSelectedObjects((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  }

  function checkAnswer() {
    let isCorrect = false;

    if (activity === "counting") {
      isCorrect = selectedObjects.length === Math.min(3, maxNumber);
    } else if (activity === "addition") {
      isCorrect = Number(answer) === additionAnswer;
    } else if (activity === "subtraction") {
      isCorrect = Number(answer) === subtractionAnswer;
    } else if (activity === "multiplication") {
      isCorrect = Number(answer) === rows * columns;
    } else if (activity === "fractions") {
      isCorrect = fractionParts.length === fractionTarget;
    }

    setFeedback(isCorrect ? "correct" : "incorrect");
  }

  const activityLabels: Record<Activity, string> = {
    counting: t.counting,
    addition: t.addition,
    subtraction: t.subtraction,
    multiplication: t.multiplication,
    fractions: t.fractions,
  };

  return (
    <section className="visual-lab">
      <div className="visual-lab-heading">
        <span className="visual-lab-eyebrow">INTERACTIVE LEARNING</span>
        <h2>{t.title}</h2>
        <p>{t.subtitle}</p>
      </div>

      <div className="visual-lab-tabs" aria-label={t.choose}>
        {ACTIVITIES.map((item) => (
          <button
            key={item}
            type="button"
            className={`visual-lab-tab ${activity === item ? "active" : ""}`}
            onClick={() => changeActivity(item)}
            aria-pressed={activity === item}
          >
            {activityLabels[item]}
          </button>
        ))}
      </div>

      <div className="visual-lab-card">
        {activity === "counting" && (
          <>
            <h3>{t.objects}</h3>
            <p className="visual-lab-instruction">
              {instructions.counting.replace(
                "{count}",
                String(Math.min(3, maxNumber))
              )}
            </p>

            <div className="visual-lab-objects">
              {numbers.map((number) => (
                <button
                  key={number}
                  type="button"
                  className={`visual-lab-object ${
                    selectedObjects.includes(number) ? "selected" : ""
                  }`}
                  onClick={() => toggleObject(number)}
                  aria-pressed={selectedObjects.includes(number)}
                  aria-label={`Object ${number}`}
                >
                  {EMOJIS[(number - 1) % EMOJIS.length]}
                </button>
              ))}
            </div>

            <p className="visual-lab-counter">
              {t.selected}: {selectedObjects.length}
            </p>
          </>
        )}

        {activity === "addition" && (
          <>
            <h3>{t.addition}</h3>
            <p className="visual-lab-instruction">
              {instructions.addition}
            </p>
            <div className="visual-lab-equation">
              <div className="visual-lab-group">
                {Array.from({ length: firstNumber }, (_, i) => (
                  <span key={i}>🍎</span>
                ))}
              </div>
              <strong>+</strong>
              <div className="visual-lab-group">
                {Array.from({ length: secondNumber }, (_, i) => (
                  <span key={i}>🍊</span>
                ))}
              </div>
            </div>
            <div className="visual-lab-question">
              {firstNumber} + {secondNumber} = ?
            </div>
            <input
              type="number"
              min="0"
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setFeedback(null);
              }}
              placeholder={t.answer}
              aria-label={t.answer}
            />
          </>
        )}

        {activity === "subtraction" && (
          <>
            <h3>{t.subtraction}</h3>
            <p className="visual-lab-instruction">
              {instructions.subtraction.replace(
                "{removed}",
                String(secondNumber)
              )}
            </p>
            <div className="visual-lab-equation">
              <div className="visual-lab-group">
                {Array.from({ length: firstNumber }, (_, i) => (
                  <span
                    key={i}
                    className={i >= subtractionAnswer ? "removed" : ""}
                  >
                    🍎
                  </span>
                ))}
              </div>
            </div>
            <div className="visual-lab-question">
              {firstNumber} − {secondNumber} = ?
            </div>
            <input
              type="number"
              min="0"
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setFeedback(null);
              }}
              placeholder={t.answer}
              aria-label={t.answer}
            />
          </>
        )}

        {activity === "multiplication" && (
          <>
            <h3>{t.multiplication}</h3>
            <p className="visual-lab-instruction">
              {instructions.multiplication}
            </p>

            <div className="visual-lab-controls">
              <label>
                {t.rows}: {rows}
                <input
                  type="range"
                  min="1"
                  max={Math.min(5, age <= 6 ? 3 : 5)}
                  value={rows}
                  onChange={(event) => {
                    setRows(Number(event.target.value));
                    setFeedback(null);
                  }}
                />
              </label>
              <label>
                {t.columns}: {columns}
                <input
                  type="range"
                  min="1"
                  max={Math.min(5, age <= 6 ? 3 : 5)}
                  value={columns}
                  onChange={(event) => {
                    setColumns(Number(event.target.value));
                    setFeedback(null);
                  }}
                />
              </label>
            </div>

            <div
              className="visual-lab-array"
              style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
            >
              {Array.from({ length: rows * columns }, (_, i) => (
                <span key={i}>⭐</span>
              ))}
            </div>

            <div className="visual-lab-question">
              {rows} × {columns} = ?
            </div>
            <input
              type="number"
              min="0"
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setFeedback(null);
              }}
              placeholder={t.answer}
              aria-label={t.answer}
            />
          </>
        )}

        {activity === "fractions" && (
          <>
            <h3>{t.fractions}</h3>
            <p className="visual-lab-instruction">{t.parts}</p>
            <div className="visual-lab-fraction">
              {Array.from({ length: fractionTotal }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`visual-lab-fraction-part ${
                    fractionParts.includes(index) ? "selected" : ""
                  }`}
                  onClick={() => {
                    setFractionParts((current) =>
                      current.includes(index)
                        ? current.filter((part) => part !== index)
                        : [...current, index]
                    );
                    setFeedback(null);
                  }}
                  aria-pressed={fractionParts.includes(index)}
                  aria-label={`Fraction part ${index + 1}`}
                >
                  {fractionParts.includes(index) ? "●" : "○"}
                </button>
              ))}
            </div>
            <div className="visual-lab-question">
              {instructions.fractions.replace(
                "{total}",
                String(fractionTotal)
              )}
            </div>
            <p className="visual-lab-counter">
              {t.selected}: {fractionParts.length}
            </p>
          </>
        )}

        <button
          type="button"
          className="visual-lab-check"
          onClick={checkAnswer}
          disabled={
            (activity === "counting" && selectedObjects.length === 0) ||
            (activity === "fractions" && fractionParts.length === 0) ||
            (["addition", "subtraction", "multiplication"].includes(activity) &&
              answer.trim() === "")
          }
        >
          {t.check}
        </button>

        {feedback && (
          <div
            className={`visual-lab-feedback ${
              feedback === "correct" ? "success" : "error"
            }`}
            role="status"
            aria-live="polite"
          >
            {feedback === "correct" ? t.correct : t.incorrect}
          </div>
        )}

        <button
          type="button"
          className="visual-lab-reset"
          onClick={resetActivity}
        >
          ↻ {t.reset}
        </button>
      </div>
    </section>
  );
}
