import { useRoutes } from "react-router-dom";
import { routesAdmin } from "../routes/routes";
import "../index.css";
import { AuthProvider } from "../context/AppContext";

function AdminApp() {
  return (
    <AuthProvider>
      {useRoutes(routesAdmin)}
    </AuthProvider>
  );
}

export default AdminApp;
