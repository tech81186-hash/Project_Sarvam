
import { Link, NavLink, Outlet } from "react-router-dom";
import "../site.css";

const products = [
  {
    name: "Interactive Learning",
    path: "/products/interactive-learning",
  },
  {
    name: "Visual Math Lab",
    path: "/products/visual-math-lab",
  },
  {
    name: "AI Math Tutor",
    path: "/products/ai-tutor",
  },
  {
    name: "Parent-Guided Learning",
    path: "/products/parent-guided",
  },
];

function SiteLayout() {
  return (
    <div className="site-layout">
      <header className="site-header">
        <Link to="/" className="site-logo" aria-label="MATHORA home">
  <img
    src="/images/mathora-logo.svg"
    alt="MATHORA — Learn. Explore. Understand."
    className="site-logo-image"
  />
</Link>

        <nav className="site-navigation" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "site-nav-link active" : "site-nav-link"
            }
          >
            Home
          </NavLink>

          <details className="site-products-menu">
            <summary className="site-nav-link">
              Products <span aria-hidden="true">⌄</span>
            </summary>

            <div className="site-products-dropdown">
              {products.map((product) => (
                <Link
                  key={product.path}
                  to={product.path}
                  className="site-product-link"
                >
                  {product.name}
                </Link>
              ))}
            </div>
          </details>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              isActive ? "site-nav-link active" : "site-nav-link"
            }
          >
            About
          </NavLink>
        </nav>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>Making mathematics easier, more visual and more enjoyable.</p>
        <p className="site-footer-credit">
          MADE BY 🩵 Tejas Prajapati
        </p>
      </footer>
    </div>
  );
}

export default SiteLayout;
