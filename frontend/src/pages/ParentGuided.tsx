
import { Link } from "react-router-dom";

const activities = [
  {
    icon: "🍎",
    title: "Counting everyday objects",
    description:
      "Count fruits, toys, blocks and other familiar objects together.",
    age: "1–3 years",
  },
  {
    icon: "🔵",
    title: "Recognising colours and shapes",
    description:
      "Explore circles, squares and colours through playful objects.",
    age: "1–3 years",
  },
  {
    icon: "🧸",
    title: "Comparing sizes",
    description:
      "Discover big and small, more and less using everyday toys.",
    age: "2–3 years",
  },
  {
    icon: "🎵",
    title: "Learning through songs",
    description:
      "Use counting rhymes, repetition and simple number songs.",
    age: "1–3 years",
  },
];

function ParentGuided() {
  return (
    <div className="product-page parent-guided-page">
      <section className="product-page-hero">
        <span className="home-eyebrow">MATHORA PRODUCT 04</span>

        <h1>
          First steps into
          <span> the world of numbers.</span>
        </h1>

        <p>
          Help little learners discover numbers, shapes, patterns
          and quantities through playful activities with their parents.
        </p>
      </section>

      <section className="parent-introduction">
        <div className="parent-illustration" aria-hidden="true">
          <span>👨‍👩‍👧</span>
          <span>🔢</span>
          <span>⭐</span>
        </div>

        <div>
          <span className="home-eyebrow">LEARN TOGETHER</span>
          <h2>Parents are the first teachers.</h2>

          <p>
            Early mathematical learning should be playful,
            interactive and supported by a caring adult.
            MATHORA's parent-guided approach encourages families
            to explore basic mathematical ideas together.
          </p>

          <p>
            For this age group, the parent participates in the
            activity rather than expecting the child to use
            a text-based application independently.
          </p>
        </div>
      </section>

      <section className="parent-activities">
        <div className="home-section-heading">
          <span className="home-eyebrow">EARLY LEARNING ACTIVITIES</span>
          <h2>Explore through everyday play</h2>
          <p>
            Simple activities that parents can introduce at home.
          </p>
        </div>

        <div className="home-product-grid">
          {activities.map((activity) => (
            <article className="home-product-card" key={activity.title}>
              <div className="home-product-card-top">
                <span className="home-product-icon">
                  {activity.icon}
                </span>
                <span className="home-product-number">
                  {activity.age}
                </span>
              </div>

              <h3>{activity.title}</h3>
              <p>{activity.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="parent-guidance-note">
        <span className="home-eyebrow">A NOTE FOR PARENTS</span>
        <h2>Make learning a joyful experience.</h2>
        <p>
          Follow your child's interest, repeat activities when
          useful, and avoid pressure to memorise or answer quickly.
          Every child develops at their own pace.
        </p>
      </section>

      <section className="about-cta">
        <h2>Ready to explore more mathematics?</h2>
        <p>Discover our interactive learning experience for older children.</p>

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

export default ParentGuided;
