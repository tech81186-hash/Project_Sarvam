
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import SiteLayout from "./components/SiteLayout";

import Home from "./pages/Home";
import About from "./pages/About";
import InteractiveLearning from "./pages/InteractiveLearning";
import VisualMathLabPage from "./pages/VisualMathLabPage";
import AITutor from "./pages/AITutor";
import ParentGuided from "./pages/ParentGuided";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route
            path="/products/interactive-learning"
            element={<InteractiveLearning />}
          />

          <Route
            path="/products/visual-math-lab"
            element={<VisualMathLabPage />}
          />

          <Route
            path="/products/ai-tutor"
            element={<AITutor />}
          />

          <Route
            path="/products/parent-guided"
            element={<ParentGuided />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
