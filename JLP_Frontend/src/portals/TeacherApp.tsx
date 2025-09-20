import { useRoutes } from "react-router-dom";
import { routesTeacher } from "../routes/routes";
import "../index.css";
import { AuthProvider } from "../context/AppContext";

function TeacherApp() {
  return (
    <AuthProvider>
      {useRoutes(routesTeacher)}
    </AuthProvider>
  );
}

export default TeacherApp;
