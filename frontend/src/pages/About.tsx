
import { Link } from "react-router-dom";

function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <span className="home-eyebrow">ABOUT MATHORA</span>

        <h1>
          Making mathematics
          <span> easier to understand.</span>
        </h1>

        <p>
          MATHORA is an educational learning platform designed to
          help children explore mathematics through interactive
          practice, visual experiences and personalised guidance.
        </p>
      </section>

      <section className="about-mission">
        <div className="about-mission-content">
          <span className="home-eyebrow">OUR MISSION</span>
          <h2>Turn mathematical confusion into curiosity.</h2>

          <p>
            Many children find mathematics difficult when they
            encounter concepts without enough visual explanation
            or individual support.
          </p>

          <p>
            MATHORA aims to address this problem by combining
            age-appropriate learning, interactive activities,
            adaptive practice and multilingual educational support.
          </p>
        </div>

        <div className="about-mission-visual" aria-hidden="true">
          <span>1 + 1</span>
          <span className="about-mission-equals">=</span>
          <strong>2</strong>
          <p>Learn by understanding.</p>
        </div>
      </section>

      <section className="about-creator">
        <div className="about-creator-avatar" aria-hidden="true">
          TP
        </div>

        <div className="about-creator-content">
          <span className="home-eyebrow">THE CREATOR</span>
          <h2>Tejas Prajapati</h2>
          <h3>Engineering Student · Technology Enthusiast</h3>

          <p>
            I am an engineering student with a strong interest in
            mathematics, physics, science and technology.
          </p>

          <p>
            I created MATHORA with the goal of exploring how
            technology and artificial intelligence can make
            mathematics more accessible, engaging and easier
            for children to understand.
          </p>

          <p>
            This project represents my interest in building
            practical technology solutions that address real
            educational challenges.
          </p>
        </div>
      </section>

      <section className="about-cta">
        <h2>Ready to explore mathematics differently?</h2>
        <p>Start discovering what you can learn with MATHORA.</p>

        <Link
          to="/products/interactive-learning"
          className="site-primary-button"
        >
          Explore interactive learning →
        </Link>
      </section>
    </div>
  );
}

export default About;
