import { useRoutes } from "react-router-dom";
import { routesMain } from "../routes/routes";
import "../index.css";
import { AuthProvider } from "../context/AppContext";

function MainApp() {
  return (
    <AuthProvider>
      {useRoutes(routesMain)}
    </AuthProvider>
  );
}

export default MainApp;
