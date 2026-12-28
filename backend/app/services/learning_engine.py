
import random
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from fractions import Fraction
from pathlib import Path


# ==================================================
# DATABASE AND PROJECT CONFIGURATION
# ==================================================

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATA_DIR = PROJECT_ROOT / "data"
DATA_DIR.mkdir(exist_ok=True)
DB_PATH = DATA_DIR / "mathora.db"

SUPPORTED_LANGUAGES = (
    "en", "hi", "bn", "gu", "kn", "ml",
    "mr", "od", "pa", "ta", "te",
)

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "हिन्दी",
    "bn": "বাংলা",
    "gu": "ગુજરાતી",
    "kn": "ಕನ್ನಡ",
    "ml": "മലയാളം",
    "mr": "मराठी",
    "od": "ଓଡ଼ିଆ",
    "pa": "ਪੰਜਾਬੀ",
    "ta": "தமிழ்",
    "te": "తెలుగు",
}

# Sarvam speech APIs use BCP-47 language codes.
# Sarvam-105B does not require a language_code parameter.
SARVAM_LANGUAGE_CODES = {
    "en": {"stt": "en-IN", "tts": "en-IN"},
    "hi": {"stt": "hi-IN", "tts": "hi-IN"},
    "bn": {"stt": "bn-IN", "tts": "bn-IN"},
    "gu": {"stt": "gu-IN", "tts": "gu-IN"},
    "kn": {"stt": "kn-IN", "tts": "kn-IN"},
    "ml": {"stt": "ml-IN", "tts": "ml-IN"},
    "mr": {"stt": "mr-IN", "tts": "mr-IN"},
    "od": {"stt": "od-IN", "tts": "od-IN"},
    "pa": {"stt": "pa-IN", "tts": "pa-IN"},
    "ta": {"stt": "ta-IN", "tts": "ta-IN"},
    "te": {"stt": "te-IN", "tts": "te-IN"},
}

GRADE_TOPICS = {
    "UKG": ["Counting"],
    "Class 1": ["Addition", "Subtraction"],
    "Class 2": ["Addition", "Subtraction"],
    "Class 3": ["Addition", "Subtraction", "Multiplication"],
    "Class 4": ["Multiplication", "Division"],
    "Class 5": ["Fractions", "Multiplication", "Division"],
    "Class 6": ["Decimals", "Fractions", "Percentages"],
    "Class 7": ["Algebra", "Integers", "Percentages"],
}

LEVEL_NAMES = {
    1: "Foundation",
    2: "Beginner",
    3: "Intermediate",
    4: "Advanced",
    5: "Mastery",
}


# ==================================================
# AGE PROFILES
# ==================================================

def get_age_group(age):
    if age < 1 or age > 15:
        raise ValueError("Age must be between 1 and 15")

    if age <= 3:
        return "Parent-guided"

    if age <= 6:
        return "Early learning"

    if age <= 9:
        return "Primary learning"

    if age <= 12:
        return "Upper primary"

    return "Advanced learning"


def get_age_profile(age):
    group = get_age_group(age)

    difficulty_limits = {
        "Parent-guided": 1,
        "Early learning": 2,
        "Primary learning": 3,
        "Upper primary": 4,
        "Advanced learning": 5,
    }

    return {
        "age": age,
        "age_group": group,
        "max_difficulty": difficulty_limits[group],
        "independent_learning_enabled": age >= 4,
        "parent_guided": age <= 3,
    }


def get_suggested_grade(age):
    if age < 1 or age > 15:
        raise ValueError("Age must be between 1 and 15")

    if age <= 5:
        return "UKG"
    if age == 6:
        return "Class 1"
    if age == 7:
        return "Class 2"
    if age == 8:
        return "Class 3"
    if age == 9:
        return "Class 4"
    if age == 10:
        return "Class 5"
    if age == 11:
        return "Class 6"

    return "Class 7"


# ==================================================
# MULTILINGUAL TOPIC LABELS
# ==================================================

TOPIC_LABELS = {
    "en": {
        "Counting": "Counting",
        "Addition": "Addition",
        "Subtraction": "Subtraction",
        "Multiplication": "Multiplication",
        "Division": "Division",
        "Fractions": "Fractions",
        "Decimals": "Decimals",
        "Percentages": "Percentages",
        "Algebra": "Algebra",
        "Integers": "Integers",
    },
    "hi": {
        "Counting": "गिनती",
        "Addition": "जोड़",
        "Subtraction": "घटाव",
        "Multiplication": "गुणा",
        "Division": "भाग",
        "Fractions": "भिन्न",
        "Decimals": "दशमलव",
        "Percentages": "प्रतिशत",
        "Algebra": "बीजगणित",
        "Integers": "पूर्णांक",
    },
    "bn": {
        "Counting": "গণনা",
        "Addition": "যোগ",
        "Subtraction": "বিয়োগ",
        "Multiplication": "গুণ",
        "Division": "ভাগ",
        "Fractions": "ভগ্নাংশ",
        "Decimals": "দশমিক",
        "Percentages": "শতাংশ",
        "Algebra": "বীজগণিত",
        "Integers": "পূর্ণসংখ্যা",
    },
    "gu": {
        "Counting": "ગણતરી",
        "Addition": "સરવાળો",
        "Subtraction": "બાદબાકી",
        "Multiplication": "ગુણાકાર",
        "Division": "ભાગાકાર",
        "Fractions": "અપૂર્ણાંક",
        "Decimals": "દશાંશ",
        "Percentages": "ટકાવારી",
        "Algebra": "બીજગણિત",
        "Integers": "પૂર્ણાંક",
    },
    "kn": {
        "Counting": "ಎಣಿಕೆ",
        "Addition": "ಸಂಕಲನ",
        "Subtraction": "ವ್ಯವಕಲನ",
        "Multiplication": "ಗುಣಾಕಾರ",
        "Division": "ಭಾಗಾಕಾರ",
        "Fractions": "ಭಿನ್ನರಾಶಿಗಳು",
        "Decimals": "ದಶಮಾಂಶಗಳು",
        "Percentages": "ಶೇಕಡಾವಾರು",
        "Algebra": "ಬೀಜಗಣಿತ",
        "Integers": "ಪೂರ್ಣಾಂಕಗಳು",
    },
    "ml": {
        "Counting": "എണ്ണൽ",
        "Addition": "സങ്കലനം",
        "Subtraction": "വ്യവകലനം",
        "Multiplication": "ഗുണനം",
        "Division": "ഹരണം",
        "Fractions": "ഭിന്നസംഖ്യകൾ",
        "Decimals": "ദശാംശങ്ങൾ",
        "Percentages": "ശതമാനങ്ങൾ",
        "Algebra": "ബീജഗണിതം",
        "Integers": "പൂർണ്ണസംഖ്യകൾ",
    },
    "mr": {
        "Counting": "मोजणी",
        "Addition": "बेरीज",
        "Subtraction": "वजाबाकी",
        "Multiplication": "गुणाकार",
        "Division": "भागाकार",
        "Fractions": "अपूर्णांक",
        "Decimals": "दशांश",
        "Percentages": "टक्केवारी",
        "Algebra": "बीजगणित",
        "Integers": "पूर्णांक",
    },
    "od": {
        "Counting": "ଗଣନା",
        "Addition": "ଯୋଗ",
        "Subtraction": "ବିୟୋଗ",
        "Multiplication": "ଗୁଣନ",
        "Division": "ଭାଗ",
        "Fractions": "ଭଗ୍ନାଂଶ",
        "Decimals": "ଦଶମିକ",
        "Percentages": "ଶତକଡ଼ା",
        "Algebra": "ବୀଜଗଣିତ",
        "Integers": "ପୂର୍ଣ୍ଣସଂଖ୍ୟା",
    },
    "pa": {
        "Counting": "ਗਿਣਤੀ",
        "Addition": "ਜੋੜ",
        "Subtraction": "ਘਟਾਓ",
        "Multiplication": "ਗੁਣਾ",
        "Division": "ਭਾਗ",
        "Fractions": "ਭਿੰਨਾਂ",
        "Decimals": "ਦਸ਼ਮਲਵ",
        "Percentages": "ਪ੍ਰਤੀਸ਼ਤ",
        "Algebra": "ਬੀਜਗਣਿਤ",
        "Integers": "ਪੂਰਨ ਅੰਕ",
    },
    "ta": {
        "Counting": "எண்ணுதல்",
        "Addition": "கூட்டல்",
        "Subtraction": "கழித்தல்",
        "Multiplication": "பெருக்கல்",
        "Division": "வகுத்தல்",
        "Fractions": "பின்னங்கள்",
        "Decimals": "தசம எண்கள்",
        "Percentages": "சதவீதம்",
        "Algebra": "இயற்கணிதம்",
        "Integers": "முழு எண்கள்",
    },
    "te": {
        "Counting": "లెక్కింపు",
        "Addition": "కూడిక",
        "Subtraction": "తీసివేత",
        "Multiplication": "గుణకారం",
        "Division": "భాగహారం",
        "Fractions": "భిన్నాలు",
        "Decimals": "దశాంశాలు",
        "Percentages": "శాతాలు",
        "Algebra": "బీజగణితం",
        "Integers": "పూర్ణాంకాలు",
    },
}


# ==================================================
# QUESTION PREFIXES
# ==================================================

PROMPTS = {
    "en": "Solve this problem:",
    "hi": "इस सवाल को हल करें:",
    "bn": "এই সমস্যাটি সমাধান করো:",
    "gu": "આ પ્રશ્ન ઉકેલો:",
    "kn": "ಈ ಸಮಸ್ಯೆಯನ್ನು ಬಿಡಿಸಿ:",
    "ml": "ഈ പ്രശ്നം പരിഹരിക്കുക:",
    "mr": "हे उदाहरण सोडवा:",
    "od": "ଏହି ପ୍ରଶ୍ନର ସମାଧାନ କର:",
    "pa": "ਇਸ ਸਵਾਲ ਨੂੰ ਹੱਲ ਕਰੋ:",
    "ta": "இந்தக் கணக்கைத் தீர்க்கவும்:",
    "te": "ఈ సమస్యను పరిష్కరించండి:",
}


# ==================================================
# MULTILINGUAL HINTS
# ==================================================

HINTS = {
    "en": {
        "Counting": "Think about the number that comes immediately after the given number.",
        "Addition": "Add the numbers step by step. You can start with the larger number.",
        "Subtraction": "Start with the first number and take away the second number.",
        "Multiplication": "Think about repeated addition or use your multiplication tables.",
        "Division": "Ask yourself: which number multiplied by the divisor gives the dividend?",
        "Fractions": "Look at the denominators. The two parts together make one whole.",
        "Decimals": "Line up the decimal points before adding.",
        "Percentages": "Remember that a percentage means a part out of 100.",
        "Algebra": "Use the opposite operation to isolate x.",
        "Integers": "Pay attention to the positive and negative signs.",
    },
    "hi": {
        "Counting": "दी गई संख्या के ठीक बाद आने वाली संख्या के बारे में सोचें।",
        "Addition": "संख्याओं को धीरे-धीरे जोड़ें। बड़ी संख्या से शुरू कर सकते हैं।",
        "Subtraction": "पहली संख्या में से दूसरी संख्या घटाएँ।",
        "Multiplication": "बार-बार जोड़ने या पहाड़ों का उपयोग करने के बारे में सोचें।",
        "Division": "सोचें: भाजक को किस संख्या से गुणा करने पर भाज्य मिलेगा?",
        "Fractions": "हर को ध्यान से देखें। दोनों हिस्से मिलकर एक पूरा बनाते हैं।",
        "Decimals": "जोड़ने से पहले दशमलव बिंदुओं को एक सीध में रखें।",
        "Percentages": "प्रतिशत का अर्थ 100 में से एक हिस्सा है।",
        "Algebra": "x को अकेला करने के लिए विपरीत गणितीय क्रिया का उपयोग करें।",
        "Integers": "धनात्मक और ऋणात्मक चिह्नों पर ध्यान दें।",
    },
    "bn": {
        "Counting": "দেওয়া সংখ্যার ঠিক পরের সংখ্যাটি ভাবো।",
        "Addition": "ধাপে ধাপে সংখ্যাগুলো যোগ করো।",
        "Subtraction": "প্রথম সংখ্যা থেকে দ্বিতীয় সংখ্যাটি বিয়োগ করো।",
        "Multiplication": "বারবার যোগ করার কথা ভাবো অথবা নামতা ব্যবহার করো।",
        "Division": "ভাজককে কোন সংখ্যা দিয়ে গুণ করলে ভাজ্য পাওয়া যায় তা ভাবো।",
        "Fractions": "হরগুলোর দিকে খেয়াল করো। দুটি অংশ মিলে একটি সম্পূর্ণ হয়।",
        "Decimals": "যোগ করার আগে দশমিক বিন্দুগুলো একই সারিতে রাখো।",
        "Percentages": "মনে রেখো, শতাংশ মানে ১০০-এর মধ্যে একটি অংশ।",
        "Algebra": "x-কে আলাদা করতে বিপরীত গাণিতিক ক্রিয়া ব্যবহার করো।",
        "Integers": "ধনাত্মক ও ঋণাত্মক চিহ্নের দিকে খেয়াল করো।",
    },
    "gu": {
        "Counting": "આપેલી સંખ્યા પછી તરત આવતી સંખ્યા વિચારો.",
        "Addition": "સંખ્યાઓને પગલું પ્રમાણે ઉમેરો.",
        "Subtraction": "પહેલી સંખ્યામાંથી બીજી સંખ્યા બાદ કરો.",
        "Multiplication": "વારંવાર સરવાળો કરવાની રીત અથવા ઘડિયાનો ઉપયોગ કરો.",
        "Division": "વિચારો કે ભાજકને કઈ સંખ્યાથી ગુણવાથી ભાજ્ય મળે છે.",
        "Fractions": "છેદ પર ધ્યાન આપો. બંને ભાગ મળીને એક પૂર્ણ ભાગ બને છે.",
        "Decimals": "સરવાળો કરતાં પહેલાં દશાંશ બિંદુઓને એક સીધમાં ગોઠવો.",
        "Percentages": "ટકાવારી એટલે ૧૦૦માંથી એક ભાગ.",
        "Algebra": "x ને એકલું કરવા વિરુદ્ધ ગણિતીય ક્રિયાનો ઉપયોગ કરો.",
        "Integers": "ધન અને ઋણ ચિહ્નો પર ધ્યાન આપો.",
    },
    "kn": {
        "Counting": "ಕೊಟ್ಟಿರುವ ಸಂಖ್ಯೆಯ ನಂತರ ಬರುವ ಸಂಖ್ಯೆಯನ್ನು ಯೋಚಿಸಿ.",
        "Addition": "ಸಂಖ್ಯೆಗಳನ್ನು ಹಂತ ಹಂತವಾಗಿ ಕೂಡಿಸಿ.",
        "Subtraction": "ಮೊದಲ ಸಂಖ್ಯೆಯಿಂದ ಎರಡನೇ ಸಂಖ್ಯೆಯನ್ನು ಕಳೆಯಿರಿ.",
        "Multiplication": "ಪುನರಾವರ್ತಿತ ಸಂಕಲನ ಅಥವಾ ಗುಣಾಕಾರದ ಕೋಷ್ಟಕ ಬಳಸಿ.",
        "Division": "ಭಾಜಕವನ್ನು ಯಾವ ಸಂಖ್ಯೆಯಿಂದ ಗುಣಿಸಿದರೆ ಭಾಜ್ಯ ಸಿಗುತ್ತದೆ ಎಂದು ಯೋಚಿಸಿ.",
        "Fractions": "ಛೇದಗಳ ಕಡೆ ಗಮನ ಕೊಡಿ. ಎರಡು ಭಾಗಗಳು ಸೇರಿ ಒಂದು ಪೂರ್ಣವಾಗುತ್ತವೆ.",
        "Decimals": "ಕೂಡುವ ಮೊದಲು ದಶಮಾಂಶ ಬಿಂದುಗಳನ್ನು ಒಂದೇ ಸಾಲಿನಲ್ಲಿ ಇರಿಸಿ.",
        "Percentages": "ಶೇಕಡಾವಾರು ಎಂದರೆ 100ರಲ್ಲಿ ಒಂದು ಭಾಗ.",
        "Algebra": "x ಅನ್ನು ಪ್ರತ್ಯೇಕಿಸಲು ವಿರುದ್ಧ ಗಣಿತ ಕ್ರಿಯೆಯನ್ನು ಬಳಸಿ.",
        "Integers": "ಧನಾತ್ಮಕ ಮತ್ತು ಋಣಾತ್ಮಕ ಚಿಹ್ನೆಗಳನ್ನು ಗಮನಿಸಿ.",
    },
    "ml": {
        "Counting": "നൽകിയ സംഖ്യയ്ക്ക് തൊട്ടുപിന്നാലെ വരുന്ന സംഖ്യ ചിന്തിക്കുക.",
        "Addition": "സംഖ്യകൾ ഘട്ടംഘട്ടമായി കൂട്ടുക.",
        "Subtraction": "ആദ്യ സംഖ്യയിൽ നിന്ന് രണ്ടാമത്തെ സംഖ്യ കുറയ്ക്കുക.",
        "Multiplication": "ആവർത്തിച്ചുള്ള കൂട്ടൽ അല്ലെങ്കിൽ ഗുണനപ്പട്ടിക ഉപയോഗിക്കുക.",
        "Division": "ഹാരത്തെ ഏത് സംഖ്യ കൊണ്ട് ഗുണിച്ചാൽ ഹരണം ലഭിക്കും എന്ന് ചിന്തിക്കുക.",
        "Fractions": "ഹരങ്ങൾ ശ്രദ്ധിക്കുക. രണ്ട് ഭാഗങ്ങളും ചേർന്ന് ഒരു പൂർണ്ണമാകുന്നു.",
        "Decimals": "കൂട്ടുന്നതിന് മുമ്പ് ദശാംശ ബിന്ദുക്കൾ ഒരേ നിരയിൽ ക്രമീകരിക്കുക.",
        "Percentages": "ശതമാനം എന്നത് നൂറിൽ ഒരു ഭാഗമാണെന്ന് ഓർക്കുക.",
        "Algebra": "x-നെ ഒറ്റപ്പെടുത്താൻ വിപരീത ഗണിതക്രിയ ഉപയോഗിക്കുക.",
        "Integers": "ധന, ഋണ ചിഹ്നങ്ങൾ ശ്രദ്ധിക്കുക.",
    },
    "mr": {
        "Counting": "दिलेल्या संख्येनंतर लगेच येणाऱ्या संख्येचा विचार करा.",
        "Addition": "संख्या टप्प्याटप्प्याने मिळवा. मोठ्या संख्येपासून सुरुवात करू शकता.",
        "Subtraction": "पहिल्या संख्येमधून दुसरी संख्या वजा करा.",
        "Multiplication": "पुनरावृत्तीची बेरीज किंवा पाढ्यांचा उपयोग करा.",
        "Division": "विचार करा: भाजकाला कोणत्या संख्येने गुणल्यास भाज्य मिळेल?",
        "Fractions": "छेदाकडे लक्ष द्या. दोन्ही भाग मिळून एक पूर्ण भाग होतो.",
        "Decimals": "बेरीज करण्यापूर्वी दशांश बिंदू एका रेषेत ठेवा.",
        "Percentages": "टक्केवारी म्हणजे 100 पैकी एक भाग हे लक्षात ठेवा.",
        "Algebra": "x ला स्वतंत्र करण्यासाठी विरुद्ध गणिती क्रिया वापरा.",
        "Integers": "धन आणि ऋण चिन्हांकडे लक्ष द्या.",
    },
    "od": {
        "Counting": "ଦିଆଯାଇଥିବା ସଂଖ୍ୟା ପରେ ତୁରନ୍ତ ଆସୁଥିବା ସଂଖ୍ୟା ଭାବନ୍ତୁ।",
        "Addition": "ସଂଖ୍ୟାଗୁଡ଼ିକୁ ପଦକ୍ଷେପ ଅନୁସାରେ ଯୋଗ କରନ୍ତୁ।",
        "Subtraction": "ପ୍ରଥମ ସଂଖ୍ୟାରୁ ଦ୍ୱିତୀୟ ସଂଖ୍ୟା ବିୟୋଗ କରନ୍ତୁ।",
        "Multiplication": "ବାରମ୍ବାର ଯୋଗ କରିବା କିମ୍ବା ଗୁଣନ ସାରଣୀ ବ୍ୟବହାର କରନ୍ତୁ।",
        "Division": "ଭାଜକକୁ କେଉଁ ସଂଖ୍ୟାରେ ଗୁଣିଲେ ଭାଜ୍ୟ ମିଳିବ ଭାବନ୍ତୁ।",
        "Fractions": "ହରଗୁଡ଼ିକୁ ଧ୍ୟାନ ଦିଅନ୍ତୁ। ଦୁଇଟି ଅଂଶ ମିଶି ଏକ ସମ୍ପୂର୍ଣ୍ଣ ହୁଏ।",
        "Decimals": "ଯୋଗ କରିବା ପୂର୍ବରୁ ଦଶମିକ ବିନ୍ଦୁଗୁଡ଼ିକୁ ଏକ ଧାଡ଼ିରେ ରଖନ୍ତୁ।",
        "Percentages": "ଶତକଡ଼ା ଅର୍ଥ 100 ରୁ ଗୋଟିଏ ଅଂଶ।",
        "Algebra": "x କୁ ଅଲଗା କରିବା ପାଇଁ ବିପରୀତ ଗାଣିତିକ କ୍ରିୟା ବ୍ୟବହାର କରନ୍ତୁ।",
        "Integers": "ଧନାତ୍ମକ ଏବଂ ଋଣାତ୍ମକ ଚିହ୍ନଗୁଡ଼ିକୁ ଧ୍ୟାନ ଦିଅନ୍ତୁ।",
    },
    "pa": {
        "Counting": "ਦਿੱਤੀ ਗਈ ਗਿਣਤੀ ਤੋਂ ਤੁਰੰਤ ਬਾਅਦ ਆਉਣ ਵਾਲੀ ਗਿਣਤੀ ਬਾਰੇ ਸੋਚੋ।",
        "Addition": "ਗਿਣਤੀਆਂ ਨੂੰ ਕਦਮ-ਦਰ-ਕਦਮ ਜੋੜੋ।",
        "Subtraction": "ਪਹਿਲੀ ਗਿਣਤੀ ਵਿੱਚੋਂ ਦੂਜੀ ਗਿਣਤੀ ਘਟਾਓ।",
        "Multiplication": "ਵਾਰ-ਵਾਰ ਜੋੜਨ ਜਾਂ ਪਹਾੜੇ ਵਰਤਣ ਬਾਰੇ ਸੋਚੋ।",
        "Division": "ਸੋਚੋ ਕਿ ਭਾਜਕ ਨੂੰ ਕਿਹੜੀ ਗਿਣਤੀ ਨਾਲ ਗੁਣਾ ਕਰਨ ਤੇ ਭਾਜ ਮਿਲੇਗਾ।",
        "Fractions": "ਹਰਾਂ ਵੱਲ ਧਿਆਨ ਦਿਓ। ਦੋਵੇਂ ਹਿੱਸੇ ਮਿਲ ਕੇ ਇੱਕ ਪੂਰਾ ਬਣਾਉਂਦੇ ਹਨ।",
        "Decimals": "ਜੋੜਨ ਤੋਂ ਪਹਿਲਾਂ ਦਸ਼ਮਲਵ ਬਿੰਦੂ ਇੱਕ ਲਾਈਨ ਵਿੱਚ ਰੱਖੋ।",
        "Percentages": "ਯਾਦ ਰੱਖੋ, ਪ੍ਰਤੀਸ਼ਤ ਦਾ ਮਤਲਬ 100 ਵਿੱਚੋਂ ਇੱਕ ਹਿੱਸਾ ਹੈ।",
        "Algebra": "x ਨੂੰ ਅਲੱਗ ਕਰਨ ਲਈ ਉਲਟੀ ਗਣਿਤਕ ਕਿਰਿਆ ਵਰਤੋ।",
        "Integers": "ਧਨਾਤਮਕ ਅਤੇ ਰਿਣਾਤਮਕ ਨਿਸ਼ਾਨਾਂ ਵੱਲ ਧਿਆਨ ਦਿਓ।",
    },
    "ta": {
        "Counting": "கொடுக்கப்பட்ட எண்ணுக்கு அடுத்ததாக வரும் எண்ணை நினைத்துப் பாருங்கள்.",
        "Addition": "எண்களைப் படிப்படியாகக் கூட்டுங்கள்.",
        "Subtraction": "முதல் எண்ணிலிருந்து இரண்டாவது எண்ணைக் கழிக்கவும்.",
        "Multiplication": "மீண்டும் மீண்டும் கூட்டுதல் அல்லது பெருக்கல் அட்டவணையைப் பயன்படுத்துங்கள்.",
        "Division": "வகுக்கும் எண்ணை எந்த எண்ணால் பெருக்கினால் கிடைக்கும் என்று சிந்தியுங்கள்.",
        "Fractions": "பகுதிகளைக் கவனியுங்கள். இரண்டு பகுதிகளும் சேர்ந்து ஒரு முழுமையாகும்.",
        "Decimals": "கூட்டுவதற்கு முன் தசமப் புள்ளிகளை ஒரே வரிசையில் வைக்கவும்.",
        "Percentages": "சதவீதம் என்பது 100-இல் ஒரு பகுதி என்பதை நினைவில் கொள்ளுங்கள்.",
        "Algebra": "x-ஐத் தனியாக்க எதிர் கணிதச் செயல்பாட்டைப் பயன்படுத்துங்கள்.",
        "Integers": "நேர்மறை மற்றும் எதிர்மறைக் குறிகளை கவனியுங்கள்.",
    },
    "te": {
        "Counting": "ఇచ్చిన సంఖ్య తర్వాత వెంటనే వచ్చే సంఖ్యను ఆలోచించండి.",
        "Addition": "సంఖ్యలను దశలవారీగా కలపండి.",
        "Subtraction": "మొదటి సంఖ్య నుండి రెండవ సంఖ్యను తీసివేయండి.",
        "Multiplication": "పదేపదే కూడిక లేదా గుణకార పట్టికలను ఉపయోగించండి.",
        "Division": "భాజకాన్ని ఏ సంఖ్యతో గుణిస్తే భాజ్యం వస్తుందో ఆలోచించండి.",
        "Fractions": "హారాలను గమనించండి. రెండు భాగాలు కలిసి ఒక మొత్తమవుతాయి.",
        "Decimals": "కూడే ముందు దశాంశ బిందువులను ఒకే వరుసలో ఉంచండి.",
        "Percentages": "శాతం అంటే 100లో ఒక భాగమని గుర్తుంచుకోండి.",
        "Algebra": "x ను విడిగా చేయడానికి వ్యతిరేక గణిత చర్యను ఉపయోగించండి.",
        "Integers": "ధనాత్మక మరియు రుణాత్మక గుర్తులను గమనించండి.",
    },
}


# ==================================================
# MULTILINGUAL FEEDBACK
# ==================================================

FEEDBACK = {
    "en": {
        "correct": "Correct! Well done!",
        "incorrect": "Not quite. Let's learn from this and try again.",
    },
    "hi": {
        "correct": "सही जवाब! बहुत अच्छा!",
        "incorrect": "अभी सही नहीं है। चलिए समझते हैं और फिर कोशिश करते हैं।",
    },
    "bn": {
        "correct": "সঠিক উত্তর! খুব ভালো!",
        "incorrect": "এটি পুরোপুরি সঠিক নয়। চলো শিখে আবার চেষ্টা করি।",
    },
    "gu": {
        "correct": "સાચો જવાબ! ખૂબ સરસ!",
        "incorrect": "જવાબ હજી સાચો નથી. ચાલો શીખીને ફરી પ્રયત્ન કરીએ.",
    },
    "kn": {
        "correct": "ಸರಿಯಾದ ಉತ್ತರ! ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!",
        "incorrect": "ಇದು ಸರಿಯಾಗಿಲ್ಲ. ಕಲಿತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸೋಣ.",
    },
    "ml": {
        "correct": "ശരിയായ ഉത്തരം! വളരെ നന്നായി!",
        "incorrect": "ഇത് ശരിയായില്ല. പഠിച്ച് വീണ്ടും ശ്രമിക്കാം.",
    },
    "mr": {
        "correct": "बरोबर उत्तर! छान काम केले!",
        "incorrect": "अजून बरोबर नाही. चला समजून घेऊ आणि पुन्हा प्रयत्न करूया.",
    },
    "od": {
        "correct": "ସଠିକ୍ ଉତ୍ତର! ବହୁତ ଭଲ!",
        "incorrect": "ଉତ୍ତରଟି ଠିକ୍ ନୁହେଁ। ଚାଲ ଶିଖି ପୁଣି ଚେଷ୍ଟା କରିବା।",
    },
    "pa": {
        "correct": "ਸਹੀ ਜਵਾਬ! ਬਹੁਤ ਵਧੀਆ!",
        "incorrect": "ਹਾਲੇ ਸਹੀ ਨਹੀਂ। ਆਓ ਸਿੱਖ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੀਏ।",
    },
    "ta": {
        "correct": "சரியான பதில்! அருமை!",
        "incorrect": "இது சரியான பதில் இல்லை. கற்றுக்கொண்டு மீண்டும் முயற்சிப்போம்.",
    },
    "te": {
        "correct": "సరైన సమాధానం! చాలా బాగుంది!",
        "incorrect": "ఇది సరైన సమాధానం కాదు. నేర్చుకొని మళ్లీ ప్రయత్నిద్దాం.",
    },
}


# ==================================================
# DATABASE CONNECTION AND MIGRATIONS
# ==================================================
@contextmanager
def connect():
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row

    try:
        connection.execute("PRAGMA foreign_keys = ON")
        yield connection
        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def init_db():
    with connect() as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS learning_sessions (
                session_id TEXT PRIMARY KEY,
                grade TEXT NOT NULL,
                language TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS learning_questions (
                question_id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                grade TEXT NOT NULL,
                topic TEXT NOT NULL,
                difficulty INTEGER NOT NULL,
                prompt TEXT NOT NULL,
                answer TEXT NOT NULL,
                hint TEXT NOT NULL,
                hint_used INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY(session_id)
                    REFERENCES learning_sessions(session_id)
            );

            CREATE TABLE IF NOT EXISTS learning_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                question_id TEXT NOT NULL,
                topic TEXT NOT NULL,
                difficulty INTEGER NOT NULL,
                correct INTEGER NOT NULL,
                attempt_number INTEGER NOT NULL,
                elapsed_ms INTEGER NOT NULL,
                hint_used INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY(session_id)
                    REFERENCES learning_sessions(session_id),
                FOREIGN KEY(question_id)
                    REFERENCES learning_questions(question_id)
            );

            CREATE INDEX IF NOT EXISTS idx_attempts_session_topic
            ON learning_attempts(session_id, topic);

            CREATE INDEX IF NOT EXISTS idx_questions_session
            ON learning_questions(session_id);
        """)

        session_columns = {
            row["name"]
            for row in db.execute(
                "PRAGMA table_info(learning_sessions)"
            ).fetchall()
        }

        if "age" not in session_columns:
            db.execute("""
                ALTER TABLE learning_sessions
                ADD COLUMN age INTEGER NOT NULL DEFAULT 9
            """)

        question_columns = {
            row["name"]
            for row in db.execute(
                "PRAGMA table_info(learning_questions)"
            ).fetchall()
        }

        if "completed" not in question_columns:
            db.execute("""
                ALTER TABLE learning_questions
                ADD COLUMN completed INTEGER NOT NULL DEFAULT 0
            """)

        # Progressive hint tracking
        if "hint_count" not in question_columns:
            db.execute("""
                ALTER TABLE learning_questions
                ADD COLUMN hint_count INTEGER NOT NULL DEFAULT 0
            """)

        if "last_hint" not in question_columns:
            db.execute("""
                ALTER TABLE learning_questions
                ADD COLUMN last_hint TEXT
            """)

                # Persist submitted answers for question history and answer review.
        attempt_columns = {
            row["name"]
            for row in db.execute(
                "PRAGMA table_info(learning_attempts)"
            ).fetchall()
        }

        if "submitted_answer" not in attempt_columns:
            db.execute("""
                ALTER TABLE learning_attempts
                ADD COLUMN submitted_answer TEXT
            """)

def now():
    return datetime.now(timezone.utc).isoformat()


# ==================================================
# LEARNING SESSIONS
# ==================================================

def create_session(grade, language, session_id=None, age=9):
    if grade not in GRADE_TOPICS:
        raise ValueError("Unsupported grade")

    if language not in SUPPORTED_LANGUAGES:
        raise ValueError("Unsupported language")

    if isinstance(age, bool) or not isinstance(age, int) or not 1 <= age <= 15:
        raise ValueError("Age must be an integer between 1 and 15")

    if age <= 3:
        raise ValueError(
            "Ages 1–3 use parent-guided mode and cannot start independent sessions"
        )

    session_id = session_id or str(uuid.uuid4())

    with connect() as db:
        existing = db.execute(
            "SELECT * FROM learning_sessions WHERE session_id = ?",
            (session_id,)
        ).fetchone()

        if existing:
            if existing["grade"] != grade:
                raise ValueError("Session already belongs to another grade")

            db.execute("""
                UPDATE learning_sessions
                SET language = ?, age = ?
                WHERE session_id = ?
            """, (language, age, session_id))

        else:
            db.execute("""
                INSERT INTO learning_sessions
                (session_id, grade, language, created_at, age)
                VALUES (?, ?, ?, ?, ?)
            """, (session_id, grade, language, now(), age))

    return {
        "session_id": session_id,
        "grade": grade,
        "language": language,
        "language_name": LANGUAGE_NAMES[language],
        "age": age,
        "age_group": get_age_group(age),
        "age_profile": get_age_profile(age),
    }


def get_session(session_id):
    with connect() as db:
        row = db.execute(
            "SELECT * FROM learning_sessions WHERE session_id = ?",
            (session_id,)
        ).fetchone()

    return dict(row) if row else None


def normalize_answer(value):
    try:
        return Fraction(str(value).strip())
    except (ValueError, ZeroDivisionError, TypeError):
        return None


# ==================================================
# QUESTION GENERATION
# ==================================================

def generate_problem(topic, difficulty, language):
    if language not in SUPPORTED_LANGUAGES:
        raise ValueError("Unsupported language")

    if difficulty not in LEVEL_NAMES:
        raise ValueError("Unsupported difficulty")

    rng = random.SystemRandom()

    scale = {
        1: (5, 10),
        2: (10, 25),
        3: (25, 60),
        4: (60, 150),
        5: (100, 500),
    }

    low, high = scale[difficulty]
    prefix = PROMPTS[language]
    hint = HINTS[language][topic]

    if topic == "Counting":
        number = rng.randint(1, high)
        after_templates = {
            "en": f"What number comes after {number - 1}?",
            "hi": f"{number - 1} के बाद कौन-सी संख्या आती है?",
            "bn": f"{number - 1}-এর পরে কোন সংখ্যা আসে?",
            "gu": f"{number - 1} પછી કઈ સંખ્યા આવે છે?",
            "kn": f"{number - 1} ರ ನಂತರ ಯಾವ ಸಂಖ್ಯೆ ಬರುತ್ತದೆ?",
            "ml": f"{number - 1} കഴിഞ്ഞ് ഏത് സംഖ്യ വരും?",
            "mr": f"{number - 1} नंतर कोणती संख्या येते?",
            "od": f"{number - 1} ପରେ କେଉଁ ସଂଖ୍ୟା ଆସେ?",
            "pa": f"{number - 1} ਤੋਂ ਬਾਅਦ ਕਿਹੜੀ ਗਿਣਤੀ ਆਉਂਦੀ ਹੈ?",
            "ta": f"{number - 1} க்குப் பிறகு எந்த எண் வரும்?",
            "te": f"{number - 1} తర్వాత ఏ సంఖ్య వస్తుంది?",
        }
        return f"{prefix} {after_templates[language]}", str(number), hint

    if topic == "Addition":
        a = rng.randint(low, high)
        b = rng.randint(low, high)
        return f"{prefix} {a} + {b} = ?", str(a + b), hint

    if topic == "Subtraction":
        a = rng.randint(low, high)
        b = rng.randint(1, a)
        return f"{prefix} {a} - {b} = ?", str(a - b), hint

    if topic == "Multiplication":
        maximum = max(5, min(20, difficulty * 4))
        a = rng.randint(2, maximum)
        b = rng.randint(2, maximum)
        return f"{prefix} {a} × {b} = ?", str(a * b), hint

    if topic == "Division":
        divisor = rng.randint(2, max(3, difficulty * 3))
        answer = rng.randint(2, max(4, difficulty * 5))
        dividend = divisor * answer
        return f"{prefix} {dividend} ÷ {divisor} = ?", str(answer), hint

    if topic == "Fractions":
        denominator = rng.choice([2, 3, 4, 5, 6, 8, 10])
        numerator = rng.randint(1, denominator - 1)
        return (
            f"{prefix} {numerator}/{denominator} + "
            f"{denominator - numerator}/{denominator} = ?",
            "1",
            hint,
        )

    if topic == "Decimals":
        a = rng.randint(10, 999) / 100
        b = rng.randint(10, 999) / 100
        answer = round(a + b, 2)
        return f"{prefix} {a:.2f} + {b:.2f} = ?", str(answer), hint

    if topic == "Percentages":
        percentage = rng.choice([10, 20, 25, 50, 75])
        number = rng.choice([20, 40, 60, 80, 100, 200])

        percentage_templates = {
            "en": f"What is {percentage}% of {number}?",
            "hi": f"{number} का {percentage}% कितना है?",
            "bn": f"{number}-এর {percentage}% কত?",
            "gu": f"{number} ના {percentage}% કેટલા થાય?",
            "kn": f"{number} ರಲ್ಲಿ {percentage}% ಎಷ್ಟು?",
            "ml": f"{number}-ന്റെ {percentage}% എത്രയാണ്?",
            "mr": f"{number} चा {percentage}% किती आहे?",
            "od": f"{number} ର {percentage}% କେତେ?",
            "pa": f"{number} ਦਾ {percentage}% ਕਿੰਨਾ ਹੈ?",
            "ta": f"{number}-இல் {percentage}% எவ்வளவு?",
            "te": f"{number} లో {percentage}% ఎంత?",
        }

        answer = number * percentage // 100
        return f"{prefix} {percentage_templates[language]}", str(answer), hint

    if topic == "Algebra":
        x = rng.randint(low, high)
        offset = rng.randint(2, 20)
        total = x + offset

        algebra_templates = {
            "en": f"If x + {offset} = {total}, find x.",
            "hi": f"यदि x + {offset} = {total}, तो x ज्ञात करें।",
            "bn": f"যদি x + {offset} = {total} হয়, তবে x নির্ণয় করো।",
            "gu": f"જો x + {offset} = {total}, તો x શોધો.",
            "kn": f"x + {offset} = {total} ಆದರೆ, x ಅನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.",
            "ml": f"x + {offset} = {total} ആണെങ്കിൽ, x കണ്ടെത്തുക.",
            "mr": f"जर x + {offset} = {total}, तर x शोधा.",
            "od": f"ଯଦି x + {offset} = {total}, ତେବେ x ନିର୍ଣ୍ଣୟ କର।",
            "pa": f"ਜੇ x + {offset} = {total}, ਤਾਂ x ਲੱਭੋ।",
            "ta": f"x + {offset} = {total} எனில், x-ஐக் கண்டறியவும்.",
            "te": f"x + {offset} = {total} అయితే, x ను కనుగొనండి.",
        }

        return f"{prefix} {algebra_templates[language]}", str(x), hint

    if topic == "Integers":
        a = rng.randint(-high, high)
        b = rng.randint(-high, high)
        return f"{prefix} {a} + ({b}) = ?", str(a + b), hint

    raise ValueError("Unsupported topic")


# ==================================================
# TOPIC PERFORMANCE AND ADAPTIVE DIFFICULTY
# ==================================================

def topic_performance(session_id, topic):
    with connect() as db:
        rows = db.execute("""
            SELECT
                correct,
                hint_used,
                elapsed_ms,
                difficulty,
                question_id,
                attempt_number
            FROM (
                SELECT
                    a.*,
                    ROW_NUMBER() OVER (
                        PARTITION BY question_id
                        ORDER BY id DESC
                    ) AS row_number
                FROM learning_attempts a
                WHERE session_id = ? AND topic = ?
            )
            WHERE row_number = 1
            ORDER BY id DESC
            LIMIT 5
        """, (session_id, topic)).fetchall()

    history = [dict(row) for row in rows]

    if not history:
        return {
            "attempts": 0,
            "accuracy": 0,
            "mastery": 0,
            "difficulty": 1,
            "history": [],
        }

    correct_count = sum(item["correct"] for item in history)

    independent_count = sum(
        item["correct"] and not item["hint_used"]
        for item in history
    )

    accuracy = correct_count / len(history)
    independence = independent_count / len(history)

    mastery = round(
        (accuracy * 0.75 + independence * 0.25) * 100
    )

    difficulty = history[0]["difficulty"]

    if len(history) >= 3:
        recent = history[:3]

        recent_accuracy = (
            sum(item["correct"] for item in recent) / len(recent)
        )

        recent_independence = (
            sum(
                item["correct"] and not item["hint_used"]
                for item in recent
            ) / len(recent)
        )

        if recent_accuracy >= 0.8 and recent_independence >= 0.6:
            difficulty = min(5, difficulty + 1)

        elif recent_accuracy < 0.4:
            difficulty = max(1, difficulty - 1)

    return {
        "attempts": len(history),
        "accuracy": round(accuracy * 100),
        "mastery": mastery,
        "difficulty": difficulty,
        "history": history,
    }


def choose_topic(session_id, grade):
    topics = GRADE_TOPICS[grade]

    performances = {
        topic: topic_performance(session_id, topic)
        for topic in topics
    }

    return min(
        topics,
        key=lambda topic: (
            performances[topic]["attempts"],
            performances[topic]["mastery"],
        )
    )


def get_overall_progress(session_id, grade):
    topics = GRADE_TOPICS[grade]

    topic_data = {
        topic: topic_performance(session_id, topic)
        for topic in topics
    }

    overall_mastery = round(
        sum(item["mastery"] for item in topic_data.values()) / len(topics)
    )

    levels = [
        item["difficulty"]
        for item in topic_data.values()
    ]

    overall_level = max(
        1,
        min(5, round(sum(levels) / len(levels)))
    )

    session = get_session(session_id)
    age = session["age"] if session else 9
    language = session["language"] if session else "en"

    return {
        "grade": grade,
        "age": age,
        "age_group": get_age_group(age),
        "overall_level": overall_level,
        "overall_level_name": LEVEL_NAMES[overall_level],
        "overall_mastery": overall_mastery,
        "topics": {
            topic: {
                "level": item["difficulty"],
                "level_name": LEVEL_NAMES[item["difficulty"]],
                "mastery": item["mastery"],
                "attempts": item["attempts"],
                "accuracy": item["accuracy"],
                "topic_label": TOPIC_LABELS[language][topic],
            }
            for topic, item in topic_data.items()
        },
    }


# ==================================================
# NEXT QUESTION
# ==================================================

def next_question(session_id):
    session = get_session(session_id)

    if not session:
        raise ValueError("Learning session not found")

    age = session["age"]

    if age <= 3:
        raise ValueError("This age group requires parent-guided mode")

    grade = session["grade"]
    language = session["language"]

    topic = choose_topic(session_id, grade)
    performance = topic_performance(session_id, topic)

    age_profile = get_age_profile(age)

    # Adaptive difficulty cannot exceed the age profile's limit.
    difficulty = min(
        performance["difficulty"],
        age_profile["max_difficulty"],
    )

    prompt, answer, hint = generate_problem(
        topic,
        difficulty,
        language,
    )

    question_id = str(uuid.uuid4())

    with connect() as db:
        db.execute("""
            INSERT INTO learning_questions
            (question_id, session_id, grade, topic, difficulty,
             prompt, answer, hint, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            question_id,
            session_id,
            grade,
            topic,
            difficulty,
            prompt,
            answer,
            hint,
            now(),
        ))

    return {
        "question_id": question_id,
        "grade": grade,
        "age": age,
        "age_group": age_profile["age_group"],
        "topic": TOPIC_LABELS[language][topic],
        "topic_key": topic,
        "difficulty": difficulty,
        "difficulty_name": LEVEL_NAMES[difficulty],
        "question": prompt,
        "hint_available": True,
        "progress": get_overall_progress(session_id, grade),
    }


# ==================================================
# QUESTION LOOKUP AND HINT
# ==================================================

def get_question_record(session_id, question_id):
    with connect() as db:
        row = db.execute("""
            SELECT *
            FROM learning_questions
            WHERE question_id = ? AND session_id = ?
        """, (question_id, session_id)).fetchone()

    return dict(row) if row else None
     
def get_question_history(session_id):
    """
    Return all questions belonging to a learning session,
    with attempt count and latest submitted answer.
    """

    with connect() as db:
        rows = db.execute("""
            SELECT
                q.question_id,
                q.grade,
                q.topic,
                q.difficulty,
                q.prompt,
                q.completed,
                q.created_at,

                COUNT(a.id) AS attempt_count,

                (
                    SELECT a2.submitted_answer
                    FROM learning_attempts AS a2
                    WHERE a2.question_id = q.question_id
                      AND a2.session_id = q.session_id
                    ORDER BY a2.attempt_number DESC
                    LIMIT 1
                ) AS latest_submitted_answer,

                (
                    SELECT a2.correct
                    FROM learning_attempts AS a2
                    WHERE a2.question_id = q.question_id
                      AND a2.session_id = q.session_id
                    ORDER BY a2.attempt_number DESC
                    LIMIT 1
                ) AS latest_correct,

                (
                    SELECT a2.created_at
                    FROM learning_attempts AS a2
                    WHERE a2.question_id = q.question_id
                      AND a2.session_id = q.session_id
                    ORDER BY a2.attempt_number DESC
                    LIMIT 1
                ) AS latest_attempt_at

            FROM learning_questions AS q

            LEFT JOIN learning_attempts AS a
                ON a.question_id = q.question_id
                AND a.session_id = q.session_id

            WHERE q.session_id = ?

            GROUP BY q.question_id

            ORDER BY q.created_at DESC
        """, (session_id,)).fetchall()

    return [dict(row) for row in rows]


def get_answer_review(session_id, question_id):
    """
    Return one question and its complete submission history.
    The lookup is restricted to the specified learning session.
    """

    with connect() as db:
        question = db.execute("""
            SELECT
                question_id,
                grade,
                topic,
                difficulty,
                prompt,
                answer,
                hint,
                hint_used,
                hint_count,
                completed,
                created_at
            FROM learning_questions
            WHERE question_id = ?
              AND session_id = ?
        """, (question_id, session_id)).fetchone()

        if not question:
            return None

        attempts = db.execute("""
            SELECT
                attempt_number,
                submitted_answer,
                correct,
                elapsed_ms,
                hint_used,
                created_at
            FROM learning_attempts
            WHERE question_id = ?
              AND session_id = ?
            ORDER BY attempt_number ASC
        """, (question_id, session_id)).fetchall()

    return {
        "question": dict(question),
        "attempts": [dict(row) for row in attempts],
    }



def request_hint(session_id, question_id):
    """
    Return progressively more helpful hints for a question.

    Hint 1: Existing topic-specific translated hint.
    Hint 2: A simpler, age-adaptive learning strategy.
    Hint 3: A more explicit problem-solving strategy.

    Hiding a hint in the frontend does not consume another level.
    Each successful API request advances the progression.
    """

    session = get_session(session_id)

    if not session:
        raise ValueError("Learning session not found")

    age = session.get("age", 9)
    language = session.get("language", "en")

    # Localized guidance for the second and third hint levels.
    guidance = {
        "en": {
            "simple": "Try using objects, drawings, or small groups to understand the numbers.",
            "detailed": "Work through the problem one step at a time. Check your operation and calculate carefully.",
        },
        "hi": {
            "simple": "संख्याओं को समझने के लिए वस्तुओं, चित्रों या छोटे समूहों का उपयोग करें।",
            "detailed": "प्रश्न को एक-एक चरण में हल करें। अपनी गणना और संक्रिया जाँचें।",
        },
        "bn": {
            "simple": "সংখ্যাগুলো বুঝতে বস্তু, ছবি বা ছোট ছোট দল ব্যবহার করো।",
            "detailed": "ধাপে ধাপে সমস্যাটি সমাধান করো। হিসাব ও গাণিতিক ক্রিয়াটি যাচাই করো।",
        },
        "gu": {
            "simple": "સંખ્યાઓ સમજવા માટે વસ્તુઓ, ચિત્રો અથવા નાના જૂથોનો ઉપયોગ કરો.",
            "detailed": "સમસ્યાને એક પછી એક પગલાંમાં ઉકેલો. તમારી ગણતરી અને ક્રિયા તપાસો.",
        },
        "kn": {
            "simple": "ಸಂಖ್ಯೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ವಸ್ತುಗಳು, ಚಿತ್ರಗಳು ಅಥವಾ ಸಣ್ಣ ಗುಂಪುಗಳನ್ನು ಬಳಸಿ.",
            "detailed": "ಸಮಸ್ಯೆಯನ್ನು ಒಂದೊಂದೇ ಹಂತವಾಗಿ ಬಿಡಿಸಿ. ನಿಮ್ಮ ಲೆಕ್ಕಾಚಾರವನ್ನು ಪರಿಶೀಲಿಸಿ.",
        },
        "ml": {
            "simple": "സംഖ്യകൾ മനസ്സിലാക്കാൻ വസ്തുക്കളോ ചിത്രങ്ങളോ ചെറിയ കൂട്ടങ്ങളോ ഉപയോഗിക്കുക.",
            "detailed": "പ്രശ്നം ഓരോ ഘട്ടമായി പരിഹരിക്കുക. നിങ്ങളുടെ കണക്കുകൂട്ടൽ പരിശോധിക്കുക.",
        },
        "mr": {
            "simple": "संख्या समजण्यासाठी वस्तू, चित्रे किंवा छोटे गट वापरा.",
            "detailed": "प्रश्न एकेक पायरीने सोडवा. तुमची गणना तपासा.",
        },
        "od": {
            "simple": "ସଂଖ୍ୟାଗୁଡ଼ିକୁ ବୁଝିବା ପାଇଁ ବସ୍ତୁ, ଚିତ୍ର କିମ୍ବା ଛୋଟ ଦଳ ବ୍ୟବହାର କର।",
            "detailed": "ପ୍ରଶ୍ନଟିକୁ ପ୍ରତ୍ୟେକ ପଦକ୍ଷେପରେ ସମାଧାନ କର। ଗଣନା ଯାଞ୍ଚ କର।",
        },
        "pa": {
            "simple": "ਨੰਬਰਾਂ ਨੂੰ ਸਮਝਣ ਲਈ ਚੀਜ਼ਾਂ, ਤਸਵੀਰਾਂ ਜਾਂ ਛੋਟੇ ਸਮੂਹਾਂ ਦੀ ਵਰਤੋਂ ਕਰੋ।",
            "detailed": "ਸਵਾਲ ਨੂੰ ਇੱਕ-ਇੱਕ ਕਦਮ ਕਰਕੇ ਹੱਲ ਕਰੋ। ਆਪਣੀ ਗਿਣਤੀ ਦੀ ਜਾਂਚ ਕਰੋ।",
        },
        "ta": {
            "simple": "எண்களைப் புரிந்துகொள்ள பொருட்கள், படங்கள் அல்லது சிறிய குழுக்களைப் பயன்படுத்துங்கள்.",
            "detailed": "கணக்கை ஒவ்வொரு படியாகத் தீர்க்கவும். உங்கள் கணக்கீட்டைச் சரிபார்க்கவும்.",
        },
        "te": {
            "simple": "సంఖ్యలను అర్థం చేసుకోవడానికి వస్తువులు, చిత్రాలు లేదా చిన్న సమూహాలను ఉపయోగించండి.",
            "detailed": "సమస్యను ఒక్కో దశగా పరిష్కరించండి. మీ లెక్కను తనిఖీ చేయండి.",
        },
    }

    # Age-appropriate guidance.
    if age <= 6:
        second_hint = guidance[language]["simple"]
        third_hint = guidance[language]["simple"]
    elif age <= 9:
        second_hint = guidance[language]["simple"]
        third_hint = guidance[language]["detailed"]
    else:
        second_hint = guidance[language]["detailed"]
        third_hint = guidance[language]["detailed"]

    with connect() as db:
        # Acquire the SQLite write lock before reading the counter.
        db.execute("BEGIN IMMEDIATE")

        question = db.execute("""
            SELECT *
            FROM learning_questions
            WHERE question_id = ? AND session_id = ?
        """, (question_id, session_id)).fetchone()

        if not question:
            raise ValueError("Question not found")

        if question["completed"]:
            raise ValueError("This question has already been completed")

        hint_count = question["hint_count"]

        if hint_count == 0:
            next_hint = question["hint"]
        elif hint_count == 1:
            next_hint = second_hint
        else:
            next_hint = third_hint

        # Stop progression at level 3.
        next_count = min(hint_count + 1, 3)

        db.execute("""
            UPDATE learning_questions
            SET
                hint_used = 1,
                hint_count = ?,
                last_hint = ?
            WHERE question_id = ? AND session_id = ?
        """, (
            next_count,
            next_hint,
            question_id,
            session_id,
        ))

    return {
        "hint": next_hint,
        "hint_number": next_count,
        "max_hints": 3,
        "hints_remaining": max(0, 3 - next_count),
    }


# ==================================================
# ANSWER EVALUATION
# ==================================================


def submit_answer(session_id, question_id, answer, elapsed_ms):
    with connect() as db:
        # Acquire the SQLite write lock before checking completion.
        # This prevents concurrent submissions from passing the same check.
        db.execute("BEGIN IMMEDIATE")

        question_row = db.execute("""
            SELECT *
            FROM learning_questions
            WHERE question_id = ? AND session_id = ?
        """, (question_id, session_id)).fetchone()

        if not question_row:
            raise ValueError("Question not found")

        question = dict(question_row)

        if question["completed"]:
            raise ValueError("This question has already been completed")

        submitted = normalize_answer(answer)
        expected = normalize_answer(question["answer"])

        correct = submitted is not None and submitted == expected

        safe_elapsed_ms = max(
            0,
            min(int(elapsed_ms), 3600000)
        )

        attempt_number = db.execute("""
            SELECT COUNT(*)
            FROM learning_attempts
            WHERE session_id = ? AND question_id = ?
        """, (session_id, question_id)).fetchone()[0] + 1

        db.execute("""
            INSERT INTO learning_attempts
            (
                session_id,
                question_id,
                topic,
                difficulty,
                correct,
                attempt_number,
                elapsed_ms,
                hint_used,
                created_at,
                submitted_answer
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            session_id,
            question_id,
            question["topic"],
            question["difficulty"],
            int(correct),
            attempt_number,
            safe_elapsed_ms,
            question["hint_used"],
            now(),
            str(answer).strip(),
        ))

        if correct:
            db.execute("""
                UPDATE learning_questions
                SET completed = 1
                WHERE question_id = ? AND session_id = ?
            """, (question_id, session_id))

    # The database transaction has committed before progress is calculated.
    session = get_session(session_id)

    if not session:
        raise ValueError("Learning session not found")

    progress = get_overall_progress(
        session_id,
        session["grade"]
    )

    performance = topic_performance(
        session_id,
        question["topic"]
    )

    language = session["language"]

    return {
        "correct": correct,
        "feedback": (
            FEEDBACK[language]["correct"]
            if correct
            else FEEDBACK[language]["incorrect"]
        ),
        "attempt_number": attempt_number,
        "topic_mastery": performance["mastery"],
        "topic_level": performance["difficulty"],
        "overall_progress": progress,
        "can_continue": correct,
    }


# ==================================================
# INITIALIZE DATABASE
# ==================================================

init_db()
