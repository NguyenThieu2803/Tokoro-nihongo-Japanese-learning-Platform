import { createRoot } from "react-dom/client";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import MainApp from "./portals/MainApp";
import TeacherApp from "./portals/TeacherApp";
import LearnerApp from "./portals/LearnerApp";
import AdminApp from "./portals/AdminApp";
// Fix cho các thư viện NodeJS như sockjs-client
import { Buffer } from "buffer";
import "../src/styles/globals.css";

window.global = window;
window.Buffer = Buffer;

// Ensure i18n is initialized before rendering
i18n
  .init()
  .then(() => {
    const rootElement = document.getElementById("root");
    if (!rootElement) {
      console.error(
        "Root element not found. Please ensure there is a <div id='root'> in your index.html."
      );
      return;
    }

    const root = createRoot(rootElement);
    root.render(
      <I18nextProvider i18n={i18n}>
        <Router>
          <Routes>
            <Route path="/*" element={<MainApp />} />
            <Route path="/teacher/*" element={<TeacherApp />} />
            <Route path="/learner/*" element={<LearnerApp />} />
            <Route path="/admin/*" element={<AdminApp />} />
          </Routes>
        </Router>
      </I18nextProvider>
    );
  })
  .catch((error) => {
    console.error("Failed to initialize i18n:", error);
  });
