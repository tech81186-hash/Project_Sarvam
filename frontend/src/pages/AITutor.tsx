
import { Link } from "react-router-dom";

function AITutor() {
  return (
    <div className="product-page ai-tutor-page">
      <section className="product-page-hero">
        <span className="home-eyebrow">MATHORA PRODUCT 03</span>

        <h1>
          Meet your personal
          <span> AI Math Tutor.</span>
        </h1>

        <p>
          A learning companion designed to help children understand
          mathematical concepts through step-by-step explanations,
          questions and personalised guidance.
        </p>
      </section>

      <section className="ai-tutor-introduction">
        <div className="ai-owl-visual" aria-label="Mathora owl tutor illustration">
          <span className="ai-owl-eyes">👀</span>
          <span className="ai-owl-body">🦉</span>
          <span className="ai-owl-sparkle">✦</span>
        </div>

        <div className="ai-tutor-content">
          <span className="home-eyebrow">YOUR LEARNING COMPANION</span>
          <h2>Ask questions. Understand concepts. Build confidence.</h2>

          <p>
            Instead of simply giving answers, the intended tutor
            experience will guide learners through the reasoning
            behind mathematical problems.
          </p>

          <ul>
            <li>Step-by-step mathematical explanations</li>
            <li>Personalised guidance based on mistakes</li>
            <li>Support for multiple Indian languages</li>
            <li>Voice-based interaction and spoken explanations</li>
          </ul>
        </div>
      </section>

      <section className="ai-tutor-technology">
        <span className="home-eyebrow">PLANNED AI TECHNOLOGY</span>
        <h2>Powered by Sarvam AI technology</h2>

        <div className="ai-technology-grid">
          <article>
            <span>🧠</span>
            <h3>Sarvam-105B</h3>
            <p>AI reasoning and personalised tutoring.</p>
          </article>

          <article>
            <span>🔊</span>
            <h3>Bulbul v4 Flash</h3>
            <p>Spoken explanations and tutor voice.</p>
          </article>

          <article>
            <span>🎙️</span>
            <h3>Saaras v4</h3>
            <p>Voice-based questions from learners.</p>
          </article>
        </div>

        <p className="ai-integration-note">
          These integrations are planned. They are not yet active
          on this page.
        </p>
      </section>

      <section className="about-cta">
        <h2>Start building your maths skills today.</h2>
        <p>Practise with our existing Interactive Learning experience.</p>

        <Link
          to="/products/interactive-learning"
          className="site-primary-button"
        >
          Start interactive learning →
        </Link>
      </section>
    </div>
  );
}

export default AITutor;
