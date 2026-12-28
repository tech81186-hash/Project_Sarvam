
import { useEffect, useState } from "react";
import VisualMathLab from "../components/VisualMathLab";
import type { Age, Language } from "../services/api";
import {
  getLearnerProfile,
  getSuggestedGrade,
  saveLearnerProfile,
} from "../services/learnerProfile";

function VisualMathLabPage() {
  const [initialProfile] = useState(() => getLearnerProfile());

  const [age, setAge] = useState<Age>(initialProfile.age);
  const [language, setLanguage] = useState<Language>(
    initialProfile.language
  );
  const [grade, setGrade] = useState(initialProfile.grade);

  useEffect(() => {
    saveLearnerProfile({
      age,
      grade,
      language,
    });
  }, [age, grade, language]);

  function handleAgeChange(nextAge: Age) {
    setAge(nextAge);
    setGrade(getSuggestedGrade(nextAge));
  }

  return (
    <div className="product-page">
      <section className="product-page-hero">
        <span className="home-eyebrow">MATHORA PRODUCT 02</span>

        <h1>
          Explore mathematics
          <span> visually.</span>
        </h1>

        <p>
          Discover mathematical concepts through interactive
          activities, visual models and hands-on practice.
        </p>
      </section>

      <section className="product-settings">
        <div>
          <label htmlFor="visual-age">Learning age</label>
          <select
            id="visual-age"
            value={age}
            onChange={(event) =>
              handleAgeChange(Number(event.target.value) as Age)
            }
          >
            {Array.from({ length: 15 }, (_, index) => index + 1).map(
              (value) => (
                <option key={value} value={value}>
                  {value} years
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label htmlFor="visual-language">Language</label>
          <select
            id="visual-language"
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as Language)
            }
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="bn">বাংলা</option>
            <option value="gu">ગુજરાતી</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="ml">മലയാളം</option>
            <option value="mr">मराठी</option>
            <option value="od">ଓଡ଼ିଆ</option>
            <option value="pa">ਪੰਜਾਬੀ</option>
            <option value="ta">தமிழ்</option>
            <option value="te">తెలుగు</option>
          </select>
        </div>
      </section>

      {age <= 3 ? (
        <section className="product-activity-section">
          <h2>Parent-Guided Learning</h2>
          <p>
            Children aged 1–3 learn through parent-guided,
            play-based activities. Independent maths exercises
            are not available in this age group.
          </p>
          <a href="/products/parent-guided">
            Open Parent-Guided Mode →
          </a>
        </section>
      ) : (
        <section className="product-activity-section">
          <VisualMathLab
            age={age}
            language={language}
            topic="Addition"
          />
        </section>
      )}
    </div>
  );
}

export default VisualMathLabPage;
