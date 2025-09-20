import { useRoutes } from "react-router-dom";
import { routesLearner } from "../routes/routes";
import "../index.css";
import { AuthProvider } from "../context/AppContext";

function LearnerApp() {
  return (
    <AuthProvider>
      {useRoutes(routesLearner)}
    </AuthProvider>
  );
}

export default LearnerApp;
