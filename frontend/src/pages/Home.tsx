
import { Link } from "react-router-dom";

const products = [
  {
    number: "01",
    title: "Interactive Learning",
    description:
      "Practise mathematics with adaptive questions, hints, explanations and personalised learning progress.",
    icon: "📚",
    path: "/products/interactive-learning",
    label: "Start learning",
  },
  {
    number: "02",
    title: "Visual Math Lab",
    description:
      "Understand mathematical concepts through interactive activities, visual models and hands-on exploration.",
    icon: "🔬",
    path: "/products/visual-math-lab",
    label: "Explore the lab",
  },
  {
    number: "03",
    title: "AI Math Tutor",
    description:
      "Get step-by-step mathematical guidance with the goal of making difficult concepts easier to understand.",
    icon: "🦉",
    path: "/products/ai-tutor",
    label: "Meet your tutor",
  },
  {
    number: "04",
    title: "Parent-Guided Learning",
    description:
      "Explore early mathematical concepts together through simple, parent-guided learning activities.",
    icon: "👨‍👩‍👧",
    path: "/products/parent-guided",
    label: "Explore early learning",
  },
];

function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <span className="home-eyebrow">
            A NEW WAY TO LEARN MATHEMATICS
          </span>

          <h1>
            Discover the joy of
            <span> learning mathematics.</span>
          </h1>

          <p>
            MATHORA makes mathematics more approachable through
            interactive practice, visual exploration and personalised
            learning experiences for children.
          </p>

          <div className="home-hero-actions">
            <Link
              to="/products/interactive-learning"
              className="site-primary-button"
            >
              Start learning <span aria-hidden="true">→</span>
            </Link>

            <Link to="/about" className="site-secondary-button">
              Discover MATHORA
            </Link>
          </div>

          <div className="home-hero-note">
            <span>✦</span>
            Designed for curious young minds aged 1–15
          </div>
        </div>

        <div className="home-hero-visual" aria-label="Mathematics learning illustration">
          <div className="home-visual-card">
            <span className="home-visual-symbol">∑</span>
            <span className="home-visual-plus">+</span>
            <span className="home-visual-multiply">×</span>
            <span className="home-visual-equals">=</span>
            <div className="home-visual-message">
              <span>Think.</span>
              <span>Explore.</span>
              <strong>Understand.</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="home-products" id="products">
        <div className="home-section-heading">
          <span className="home-eyebrow">EXPLORE MATHORA</span>
          <h2>Our learning products</h2>
          <p>
            Different ways to explore mathematics, build confidence
            and develop problem-solving skills.
          </p>
        </div>

        <div className="home-product-grid">
          {products.map((product) => (
            <article className="home-product-card" key={product.number}>
              <div className="home-product-card-top">
                <span className="home-product-icon">{product.icon}</span>
                <span className="home-product-number">
                  {product.number}
                </span>
              </div>

              <h3>{product.title}</h3>
              <p>{product.description}</p>

              <Link to={product.path} className="home-product-link">
                {product.label} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="home-about-preview">
        <div>
          <span className="home-eyebrow">OUR PURPOSE</span>
          <h2>Mathematics should be understood, not memorised.</h2>
          <p>
            We want children to build mathematical understanding
            through curiosity, practice, visual thinking and
            meaningful explanations.
          </p>
          <Link to="/about" className="site-secondary-button">
            Learn about MATHORA →
          </Link>
        </div>
        <div className="home-about-symbol" aria-hidden="true">
          ∞
        </div>
      </section>
    </div>
  );
}

export default Home;
